import { randomUUID } from "node:crypto";
import type { ServerResponse } from "node:http";
import type { Playback } from "../ui/types.ts";
export const clients = new Set<ServerResponse>();
let state: Playback = {
  session: randomUUID(),
  revision: 0,
  playing: false,
  phase: "idle",
  lastLine: "",
  error: null,
};
export const snapshot = (): Playback => ({ ...state });
export function send(event: object): void {
  for (const client of clients) client.write(`data: ${JSON.stringify(event)}\n\n`);
}
export function update(patch: Partial<Omit<Playback, "revision" | "session">>): void {
  state = { ...state, ...patch, revision: state.revision + 1 };
  send({ type: "state", state });
}
export function connect(response: ServerResponse, changed: () => void): void {
  response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
  response.write(`data: ${JSON.stringify({ type: "state", state })}\n\n`);
  clients.add(response);
  changed();
  const heartbeat = setInterval(() => response.write(": heartbeat\n\n"), 15_000);
  response.on("close", () => {
    clearInterval(heartbeat);
    clients.delete(response);
    changed();
  });
}
