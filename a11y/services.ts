import { closeServices } from "./service-close.ts";
import { createServer, type ServerResponse } from "node:http";
import { filteredVoices, voices } from "./service-data.ts";
import type { Playback } from "../skills/voice-test/ui/types.ts";
export async function startServices(pageOrigin: string) {
  const streams = new Set<ServerResponse>();
  const calls: { path: string; body: Record<string, unknown> }[] = [];
  const errors = new Set<string>();
  let listReady = Promise.withResolvers<void>();
  const connected = Promise.withResolvers<void>();
  let reconnect = Promise.withResolvers<void>();
  reconnect.resolve();
  listReady.resolve();
  let list = voices;
  let state: Playback = {
    session: "fixture",
    revision: 0,
    playing: false,
    phase: "idle",
    lastLine: "",
    error: null,
  };
  const update = (playing: boolean) => {
    state = {
      ...state,
      revision: state.revision + 1,
      playing,
      phase: playing ? "playing" : "idle",
    };
  };
  const send = (event: { type: string; text?: string }) => {
    if (!streams.size) throw new Error("The real EventSource is not connected");
    if (event.type === "done") update(false);
    if (event.type === "line" && event.text) state.lastLine = event.text;
    for (const response of streams)
      response.write(
        `data: ${JSON.stringify(event.type === "done" ? { type: "state", state } : event)}\n\n`,
      );
  };
  const server = createServer(async (request, response) => {
    response.setHeader("access-control-allow-origin", new URL(pageOrigin).origin);
    const path = new URL(request.url ?? "/", pageOrigin).pathname;
    if (path === "/api/events" && request.method === "GET") {
      await reconnect.promise;
      response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
      response.write(`retry: 1000\ndata: ${JSON.stringify({ type: "state", state })}\n\n`);
      streams.add(response);
      request.on("close", () => streams.delete(response));
      connected.resolve();
      return;
    }
    if (path === "/api/state" && request.method === "GET") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify(state));
      return;
    }
    if (!["/api/voices", "/api/play", "/api/stop"].includes(path) || request.method !== "POST") {
      response.writeHead(404, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: "Unexpected service fixture request" }));
      return;
    }
    let source = "";
    for await (const chunk of request) source += chunk;
    const body = JSON.parse(source || "{}") as Record<string, unknown>;
    calls.push({ path, body });
    if (path === "/api/voices") await listReady.promise;
    const failure = errors.has(path);
    response.writeHead(failure ? 503 : 200, { "content-type": "application/json" });
    if (failure) response.end(JSON.stringify({ error: "Test service unavailable" }));
    else if (path === "/api/voices") {
      response.end(JSON.stringify(filteredVoices(list, body)));
    } else {
      update(path === "/api/play");
      response.end(JSON.stringify(state));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Service fixture has no port");
  return {
    origin: `http://127.0.0.1:${address.port}`,
    calls,
    errors,
    connected: connected.promise,
    send,
    disconnect: () => {
      reconnect = Promise.withResolvers<void>();
      for (const response of streams) response.end();
    },
    finishSilently: () => update(false),
    reconnect: () => reconnect.resolve(),
    holdList: () => (listReady = Promise.withResolvers<void>()),
    releaseList: () => listReady.resolve(),
    setVoices: (value: typeof voices) => (list = value),
    close: () => {
      reconnect.resolve();
      return closeServices(server, streams, listReady.resolve);
    },
  };
}
