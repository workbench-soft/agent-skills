import { createServer, type ServerResponse } from "node:http";

export const voices = [
  { number: 1, id: "en-US-AvaNeural", name: "Ava", group: "female", heading: "Women" },
  { number: 2, id: "ru-RU-SvetlanaNeural", name: "Svetlana", group: "female", heading: "Women" },
  { number: 3, id: "en-US-AndrewNeural", name: "Andrew", group: "male", heading: "Men" },
  { number: 4, id: "ru-RU-DmitryNeural", name: "Dmitry", group: "male", heading: "Men" },
  { number: 5, id: "en-US-AnaNeural", name: "Ana", group: "child", heading: "Children" },
];

export async function startServices(pageOrigin: string, holdList = false) {
  const streams = new Set<ServerResponse>();
  const calls: { path: string; body: Record<string, unknown> }[] = [];
  const errors = new Set<string>();
  const listReady = Promise.withResolvers<void>();
  const connected = Promise.withResolvers<void>();
  if (!holdList) listReady.resolve();
  let list = voices;
  const send = (event: { type: string; text?: string }) => {
    if (!streams.size) throw new Error("The real EventSource is not connected");
    for (const response of streams) response.write(`data: ${JSON.stringify(event)}\n\n`);
  };
  const server = createServer(async (request, response) => {
    response.setHeader("access-control-allow-origin", new URL(pageOrigin).origin);
    const path = new URL(request.url ?? "/", pageOrigin).pathname;
    if (path === "/api/events" && request.method === "GET") {
      response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
      response.write(": connected\n\n");
      streams.add(response);
      request.on("close", () => streams.delete(response));
      connected.resolve();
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
      const groups = body.groups as string[];
      const languages = String(body.lang).split(",");
      response.end(
        JSON.stringify(
          list.filter(
            (voice) =>
              groups.includes(voice.group) &&
              (languages.includes("all") || languages.some((code) => voice.id.startsWith(code))),
          ),
        ),
      );
    } else {
      response.end("{}");
      if (path === "/api/stop") send({ type: "done" });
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
    releaseList: () => listReady.resolve(),
    setVoices: (value: typeof voices) => (list = value),
    close: async () => {
      listReady.resolve();
      for (const response of streams) response.end();
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    },
  };
}
