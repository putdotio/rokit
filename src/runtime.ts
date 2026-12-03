import { existsSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { Config, ConfigProvider, Effect, Option } from "effect";
import { validateEcpPath } from "./ecp.js";
import { InvalidInput, MissingTarget } from "./errors.js";

export const appDir = process.cwd();
export const rokitDir = join(appDir, ".rokit");
export const envPath = join(rokitDir, ".env");

export type RokitEnv = {
  readonly password?: string;
  readonly target?: string;
  readonly timeoutMs: number;
  readonly username: string;
};

export const loadLocalEnv = () => {
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
};

const rokitEnvNames = [
  "ROKIT_PASSWORD",
  "ROKIT_TARGET",
  "ROKIT_TIMEOUT_MS",
  "ROKIT_USERNAME",
  "ROKU_DEV_PASSWORD",
  "ROKU_DEV_TARGET",
] as const;

const readRokitEnvRecord = (): Record<string, string | undefined> =>
  Object.fromEntries(rokitEnvNames.map((name) => [name, process.env[name]]));

const optionalString = (name: string): Config.Config<string | undefined> =>
  Config.String(name).pipe(Config.option, Config.map(Option.getOrUndefined));

const optionalStringWithFallback = (
  name: string,
  fallbackName: string,
): Config.Config<string | undefined> =>
  Config.String(name).pipe(
    Config.orElse(() => Config.String(fallbackName)),
    Config.option,
    Config.map(Option.getOrUndefined),
  );

const rokitEnvConfig = Config.all({
  password: optionalStringWithFallback("ROKIT_PASSWORD", "ROKU_DEV_PASSWORD"),
  target: optionalStringWithFallback("ROKIT_TARGET", "ROKU_DEV_TARGET"),
  timeoutMs: optionalString("ROKIT_TIMEOUT_MS"),
  username: Config.String("ROKIT_USERNAME").pipe(Config.withDefault("rokudev")),
});

export const loadEnvEffect: Effect.Effect<RokitEnv, InvalidInput> = Effect.gen(function* () {
  const env = yield* rokitEnvConfig.pipe(
    Effect.provideService(
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromEnvRecord(readRokitEnvRecord(), { preserveEmptyStrings: true }),
    ),
    Effect.mapError((error) => new InvalidInput({ message: error.message })),
  );

  return { ...env, timeoutMs: yield* parseTimeout(env.timeoutMs) };
}).pipe(Effect.withSpan("loadEnv"));

const parseTimeout = (value: string | undefined): Effect.Effect<number, InvalidInput> => {
  if (value === undefined) {
    return Effect.succeed(10_000);
  }

  const timeout = Number(value);

  return Number.isFinite(timeout) && timeout > 0
    ? Effect.succeed(timeout)
    : Effect.fail(new InvalidInput({ message: `Invalid ROKIT_TIMEOUT_MS: ${value}` }));
};

export const requireTarget = (env: RokitEnv): string => {
  const target = env.target?.trim();

  if (!target) {
    throw new MissingTarget({});
  }

  return normalizeTarget(target);
};

export const resolveOutputPath = (path: string, label: string): string => {
  rejectUnsafeInput(path, label);

  const resolved = resolve(appDir, path);
  const relativePath = relative(appDir, resolved);

  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    fail(`${label} must stay within the current working directory`);
  }

  return resolved;
};

export const resolveFileOutputPath = (path: string, label: string): string => {
  const resolved = resolveOutputPath(path, label);

  if (resolved === appDir) {
    fail(`${label} must name a file within the current working directory`);
  }

  return resolved;
};

export const rejectUnsafeInput = (value: string, label: string): void => {
  if (
    Array.from(value).some((character) => {
      const code = character.charCodeAt(0);

      return code < 32 || code === 127;
    })
  ) {
    fail(`${label} contains control characters`);
  }
};

export const rejectUnsafeEcpPath = (value: string): void => {
  try {
    validateEcpPath(value);
  } catch (error) {
    fail(formatErrorMessage(error));
  }
};

export const fail = (message: string): never => {
  throw new InvalidInput({ message });
};

export const formatErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
};

const normalizeTarget = (target: string) =>
  target
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
