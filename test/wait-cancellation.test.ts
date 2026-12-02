import { it } from "@effect/vitest";
import { Effect, Fiber } from "effect";
import { TestClock } from "effect/testing";
import { afterEach, describe, expect, vi } from "vite-plus/test";
import { waitForActiveAppEffect } from "../src/app-control.js";

const context = { target: "192.0.2.1", timeoutMs: 1000, username: "rokudev" };

const waitPastBudget = Effect.gen(function* () {
  const fiber = yield* Effect.forkChild(Effect.flip(waitForActiveAppEffect(context, "dev", 20)));

  yield* Effect.yieldNow;
  yield* TestClock.adjust(20);

  return yield* Fiber.join(fiber);
});

describe("public wait cancellation", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.effect("aborts a stalled request at the wait budget rather than the request timeout", () =>
    Effect.gen(function* () {
      let signal: AbortSignal | undefined;

      vi.stubGlobal(
        "fetch",
        vi.fn<typeof fetch>((_input, init) => {
          signal = init?.signal ?? undefined;

          return new Promise<Response>(() => {});
        }),
      );

      const error = yield* waitPastBudget;

      expect(error.message).toContain("expected active app dev");
      expect(signal?.aborted).toBe(true);
    }),
  );

  it.effect("cancels a stalled response body at the wait budget", () =>
    Effect.gen(function* () {
      let cancelled = false;

      vi.stubGlobal(
        "fetch",
        vi.fn<typeof fetch>(
          async () =>
            new Response(
              new ReadableStream<Uint8Array>({
                pull: () => new Promise<void>(() => {}),
                cancel: () => {
                  cancelled = true;
                },
              }),
            ),
        ),
      );

      const error = yield* waitPastBudget;

      expect(error.message).toContain("expected active app dev");
      expect(cancelled).toBe(true);
    }),
  );
});
