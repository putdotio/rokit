import { Effect } from "effect";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { runPressCommandEffect } from "../src/cli-press-runner.js";
import { WaitTimeout } from "../src/errors.js";
import {
  launchApp,
  querySceneGraph,
  waitForActiveApp,
  waitForMediaPlayerState,
  waitForSceneGraphAssertion,
  waitForSceneGraphNode,
} from "../src/roku.js";
import type { RokuContext } from "../src/roku.js";

const context: RokuContext = {
  target: "192.0.2.1",
  timeoutMs: 100,
  username: "rokudev",
};

const activeAppXml = '<active-app><app id="dev" type="appl" version="1.0">Dev</app></active-app>';

const fetchFailure = (code: string): TypeError =>
  new TypeError("fetch failed", { cause: Object.assign(new Error(code), { code }) });

describe("ECP failure handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fails launch when the device refuses the connection", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(fetchFailure("ECONNREFUSED"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(launchApp(context, "dev")).rejects.toThrow(
      "POST /launch/dev failed: fetch failed",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("treats a socket reset during launch as sent and confirms the active app", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(fetchFailure("UND_ERR_SOCKET"))
      .mockResolvedValueOnce(new Response(activeAppXml));

    vi.stubGlobal("fetch", fetchMock);

    await expect(launchApp(context, "dev")).resolves.toMatchObject({ id: "dev" });
  });

  it("treats a launch timeout as sent and confirms the active app", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"))
      .mockResolvedValueOnce(new Response(activeAppXml));

    vi.stubGlobal("fetch", fetchMock);

    await expect(launchApp(context, "dev")).resolves.toMatchObject({ id: "dev" });
  });

  it("stops waiting on client errors that never clear", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response("", { status: 404 }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(waitForActiveApp(context, "dev", 30_000)).rejects.toThrow(
      "GET /query/active-app returned HTTP 404",
    );
    await expect(waitForMediaPlayerState(context, "play", 30_000)).rejects.toThrow(
      "GET /query/media-player returned HTTP 404",
    );
    await expect(
      waitForSceneGraphNode(context, "title", { state: "visible" }, 30_000),
    ).rejects.toThrow("GET /query/sgnodes/nodes returned HTTP 404");
    await expect(
      waitForSceneGraphAssertion(context, "title visible", () => {}, { timeoutMs: 30_000 }),
    ).rejects.toThrow("GET /query/sgnodes/all returned HTTP 404");
    await expect(querySceneGraph(context, { attempts: 5, retryDelayMs: 10_000 })).rejects.toThrow(
      "GET /query/sgnodes/all returned HTTP 404",
    );
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("stops pressing when the node wait hits a client error", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input) =>
        String(input).includes("/keypress/") ? new Response("") : new Response("", { status: 404 }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      Effect.runPromise(
        runPressCommandEffect(context, {
          args: {
            delayMs: 0,
            keys: ["Down"],
            maxAttempts: 8,
            until: {
              expectation: { state: "visible" },
              nodeName: "videoPlayerScreen",
              timeoutMs: 30_000,
            },
          },
          name: "press",
        }),
      ),
    ).rejects.toThrow("GET /query/sgnodes/nodes returned HTTP 404");
    expect(
      fetchMock.mock.calls.filter(([input]) => String(input).includes("/keypress/")),
    ).toHaveLength(1);
  });

  it("tags an expired wait as WaitTimeout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockImplementation(async () => new Response("", { status: 503 })),
    );

    const failure = waitForActiveApp(context, "dev", 50);

    await expect(failure).rejects.toBeInstanceOf(WaitTimeout);
    await expect(failure).rejects.toThrow(
      "expected active app dev, got unknown; last ECP error: GET /query/active-app returned HTTP 503",
    );
  });

  it("keeps waiting through server errors and rate limits", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response("", { status: 429 }))
      .mockResolvedValueOnce(new Response(activeAppXml));

    vi.stubGlobal("fetch", fetchMock);

    await expect(waitForActiveApp(context, "dev", 5000)).resolves.toMatchObject({ id: "dev" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
