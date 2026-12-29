import type { FileSystem, Path, Stdio } from "effect";
import { Effect } from "effect";
import PackageJson from "../package.json" with { type: "json" };
import { parseEffectCliEffect, runEffectCliActionEffect } from "./cli-command.js";
import { commandNeedsTarget } from "./cli-command-traits.js";
import { parseInputJsonEffect } from "./cli-input-json.js";
import { resolveInputJsonSource } from "./cli-input-source.js";
import { inferErrorOutputMode } from "./cli-options.js";
import { printError, printResult } from "./cli-output.js";
import type { Command, OutputMode, ParsedCli } from "./cli-types.js";
import { InvalidInput, normalizeError, renderError } from "./errors.js";
import type { RokitError } from "./errors.js";
import type { RokuContext } from "./roku-context.js";
import { syncRokit } from "./rokit-effect.js";
import { loadEnvEffect, loadLocalEnv, requireTarget } from "./runtime.js";

export const mainEffect = Effect.fn("mainEffect")(function* (
  argv: ReadonlyArray<string> = process.argv.slice(2),
) {
  let outputMode = inferErrorOutputMode(argv);
  let fields: ReadonlyArray<string> = [];

  yield* runMainEffect(
    argv,
    (mode) => {
      outputMode = mode;
    },
    (nextFields) => {
      fields = nextFields;
    },
  ).pipe(
    Effect.catch((error) =>
      Effect.sync(() => {
        printError(outputMode, { code: error._tag, message: renderError(error) }, fields);
        process.exitCode = 1;
      }),
    ),
  );
});

const runMainEffect: (
  argv: ReadonlyArray<string>,
  setOutputMode: (outputMode: OutputMode) => void,
  setFields: (fields: ReadonlyArray<string>) => void,
) => Effect.Effect<void, RokitError, FileSystem.FileSystem | Path.Path | Stdio.Stdio> = Effect.fn(
  "runMain",
)(function* (argv, setOutputMode, setFields) {
  if (argv.length === 0) {
    yield* runEffectCliActionEffect(["--help"]);

    return;
  }

  if (isVersionActionRequest(argv)) {
    yield* Effect.sync(() => {
      console.log(PackageJson.version);
    });

    return;
  }

  if (isEffectCliActionRequest(argv)) {
    yield* runEffectCliActionEffect(normalizeEffectCliActionArgs(argv));

    return;
  }

  const parsed = yield* parseEffectCliEffect(argv);
  yield* Effect.sync(() => {
    setOutputMode(parsed.outputMode);
    setFields(parsed.fields);
  });

  if (parsed.command === undefined && parsed.inputJson === undefined) {
    yield* runEffectCliActionEffect(["--help"]);

    return;
  }

  const command = yield* parseCommandEffect(parsed);
  const context = yield* loadContextEffect(command, parsed.dryRun);

  const { runCommandEffect } = yield* Effect.tryPromise({
    try: () => import("./cli-runner.js"),
    catch: normalizeError,
  });

  const result = yield* runCommandEffect(context, command, parsed.dryRun);

  yield* Effect.sync(() => {
    printResult(parsed.outputMode, result, parsed.fields);
  });
});

const loadContextEffect: (
  command: Command,
  dryRun: boolean,
) => Effect.Effect<RokuContext | undefined, RokitError> = Effect.fn("loadContext")(
  function* (command, dryRun) {
    if (!commandNeedsTarget(command, dryRun)) {
      return undefined;
    }

    yield* syncRokit(loadLocalEnv);
    const env = yield* loadEnvEffect;
    const target = yield* syncRokit(() => requireTarget(env));

    return {
      password: env.password,
      target,
      timeoutMs: env.timeoutMs,
      username: env.username,
    };
  },
);

const parseCommandEffect: (
  parsed: ParsedCli,
) => Effect.Effect<Command, RokitError, FileSystem.FileSystem | Stdio.Stdio> = Effect.fn(
  "parseCommand",
)(function* (parsed) {
  if (parsed.inputJson !== undefined && parsed.command !== undefined) {
    return yield* new InvalidInput({ message: "usage: rokit --input-json <json|@file|->" });
  }

  if (parsed.inputJson !== undefined) {
    const inputJson = yield* resolveInputJsonSource(parsed.inputJson);

    return yield* parseInputJsonEffect(inputJson);
  }

  if (parsed.command === undefined) {
    return yield* new InvalidInput({ message: "No command parsed" });
  }

  return parsed.command;
});

const isHelpFlag = (arg: string | undefined): boolean => arg === "--help" || arg === "-h";

const isVersionFlag = (arg: string | undefined): boolean => arg === "--version" || arg === "-v";

const isVersionActionRequest = (args: ReadonlyArray<string>): boolean =>
  hasPreTerminatorArg(args, isVersionFlag);

const isEffectCliActionRequest = (args: ReadonlyArray<string>): boolean =>
  hasPreTerminatorArg(
    args,
    (arg) => isHelpFlag(arg) || isVersionFlag(arg) || arg === "--completions",
  );

const normalizeEffectCliActionArgs = (args: ReadonlyArray<string>): ReadonlyArray<string> =>
  args.map((arg) => (arg === "-v" ? "--version" : arg));

const hasPreTerminatorArg = (
  args: ReadonlyArray<string>,
  predicate: (arg: string) => boolean,
): boolean => {
  for (const arg of args) {
    if (arg === "--") {
      return false;
    }

    if (predicate(arg)) {
      return true;
    }
  }

  return false;
};
