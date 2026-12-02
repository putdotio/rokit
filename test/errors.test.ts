import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import {
  DebugPortUnavailable,
  InvalidInput,
  MissingTarget,
  PackageZipError,
  normalizeError,
  renderError,
} from "../src/errors.js";
import { observeRokitEffect } from "../src/observation.js";

describe("rokit errors", () => {
  it.effect("renders schema-backed CLI errors", () =>
    Effect.sync(() => {
      assert.strictEqual(renderError(new InvalidInput({ message: "bad command" })), "bad command");
      assert.strictEqual(renderError(new MissingTarget({})), "ROKIT_TARGET is not set");
      assert.strictEqual(
        renderError(new DebugPortUnavailable({ detail: "connection refused", port: 8085 })),
        "Roku debug port 8085 unavailable: connection refused",
      );
    }),
  );

  it.effect("normalizes unknown thrown values at the Effect boundary", () =>
    Effect.sync(() => {
      const normalized = normalizeError(new Error("network failed"));

      assert.strictEqual(normalized._tag, "UnexpectedRokitFailure");
      assert.strictEqual(normalized.message, "network failed");
    }),
  );

  it.effect("keeps typed rokit failures for callers and JSON error codes", () =>
    Effect.sync(() => {
      const normalized = normalizeError(new PackageZipError({ detail: "manifest missing" }));

      assert.strictEqual(normalized._tag, "PackageZipError");
      assert.strictEqual(normalized.message, "manifest missing");
    }),
  );

  it.effect("tags failed observations with the error code", () =>
    Effect.gen(function* () {
      const observation = yield* observeRokitEffect(
        Effect.fail(new PackageZipError({ detail: "manifest missing" })),
      );

      assert.deepStrictEqual(observation, {
        error: { code: "PackageZipError", message: "manifest missing" },
        status: "failed",
      });
    }),
  );
});
