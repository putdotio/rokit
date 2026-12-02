import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { afterEach } from "vite-plus/test";
import { loadEnvEffect } from "../src/runtime.js";

const names = [
  "ROKIT_PASSWORD",
  "ROKIT_TARGET",
  "ROKIT_TIMEOUT_MS",
  "ROKIT_USERNAME",
  "ROKU_DEV_PASSWORD",
  "ROKU_DEV_TARGET",
] as const;

const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]));

const setEnv = (values: Partial<Record<(typeof names)[number], string>>) => {
  for (const name of names) {
    const value = values[name];

    if (value === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = value;
    }
  }
};

describe("loadEnvEffect", () => {
  afterEach(() => {
    for (const name of names) {
      const value = saved[name];

      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    }
  });

  it.effect("falls back to ROKU_DEV_* names and defaults", () =>
    Effect.gen(function* () {
      setEnv({ ROKU_DEV_PASSWORD: "secret", ROKU_DEV_TARGET: "10.0.0.5" });

      assert.deepStrictEqual(yield* loadEnvEffect, {
        password: "secret",
        target: "10.0.0.5",
        timeoutMs: 10_000,
        username: "rokudev",
      });
    }),
  );

  it.effect("keeps a blank ROKIT_TARGET instead of falling back", () =>
    Effect.gen(function* () {
      setEnv({ ROKIT_TARGET: "", ROKU_DEV_TARGET: "10.0.0.5" });

      assert.strictEqual((yield* loadEnvEffect).target, "");
    }),
  );

  it.effect("reads env changes made after an earlier load", () =>
    Effect.gen(function* () {
      setEnv({ ROKIT_TARGET: "10.0.0.5" });
      assert.strictEqual((yield* loadEnvEffect).target, "10.0.0.5");

      setEnv({ ROKIT_TARGET: "10.0.0.6" });
      assert.strictEqual((yield* loadEnvEffect).target, "10.0.0.6");
    }),
  );

  it.effect("rejects an invalid or blank ROKIT_TIMEOUT_MS", () =>
    Effect.gen(function* () {
      for (const value of ["abc", ""]) {
        setEnv({ ROKIT_TIMEOUT_MS: value });

        const error = yield* Effect.flip(loadEnvEffect);

        assert.strictEqual(error.message, `Invalid ROKIT_TIMEOUT_MS: ${value}`);
      }
    }),
  );
});
