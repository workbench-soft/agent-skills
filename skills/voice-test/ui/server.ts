// The page and playback controls share one loopback server.
import { createServer } from "node:http";
import { body, file, json, ownPage } from "./server-http.ts";
import { detach, open } from "./server-launch.ts";
import { clients, connect, snapshot } from "../backend/player-state.ts";
import { play, stop } from "../backend/player-control.ts";
import { voices } from "../backend/player-process.ts";
detach();
let idle: NodeJS.Timeout | undefined;
function watchIdle(): void {
  clearTimeout(idle);
  if (!clients.size) idle = setTimeout(() => void stop().finally(() => process.exit(0)), 8000);
}
const server = createServer(async (request, response) => {
  if (!ownPage(request, server))
    return json(response, 403, { error: "only the voice-test page may call this" });
  const path = new URL(request.url ?? "/", "http://localhost").pathname;
  try {
    if (request.method === "GET" && file(response, path)) return;
    if (request.method === "GET" && path === "/api/events") return connect(response, watchIdle);
    if (request.method === "GET" && path === "/api/state") return json(response, 200, snapshot());
    if (request.method === "POST" && path === "/api/voices")
      return json(response, 200, await voices(await body(request)));
    if (request.method === "POST" && path === "/api/play")
      return json(response, 200, play(await body(request)));
    if (request.method === "POST" && path === "/api/stop") return json(response, 200, await stop());
    json(response, 404, { error: "not found" });
  } catch (error) {
    json(response, 500, { error: error instanceof Error ? error.message : String(error) });
  }
});
server.listen(0, "127.0.0.1", () => {
  const address = server.address();
  open(`http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/`);
  idle = setTimeout(() => {
    if (!clients.size) process.exit(0);
  }, 60000);
});
