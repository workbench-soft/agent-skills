import { readFileSync } from "node:fs";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";
import type { Pick } from "./types.ts";
export function json(response: ServerResponse, status: number, body: unknown): void {
  if (response.headersSent) return;
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}
export function ownPage(request: IncomingMessage, server: Server): boolean {
  const address = server.address();
  const host = `127.0.0.1:${typeof address === "object" && address ? address.port : 0}`;
  return (
    request.headers.host === host &&
    (!request.headers.origin || request.headers.origin === `http://${host}`)
  );
}
export async function body(request: IncomingMessage): Promise<Pick> {
  let text = "";
  for await (const chunk of request) {
    text += chunk;
    if (Buffer.byteLength(text) > 32_768) throw new Error("The voice selection is too large.");
  }
  const value: unknown = JSON.parse(text || "{}");
  if (!value || typeof value !== "object") throw new Error("Choose a voice selection first.");
  const pick = value as Record<string, unknown>;
  if (
    !Array.isArray(pick.groups) ||
    !pick.groups.length ||
    !pick.groups.every(
      (group) => typeof group === "string" && ["female", "male", "child"].includes(group),
    ) ||
    typeof pick.line !== "string" ||
    !["", "en", "ru", "mix", "chunks"].includes(pick.line) ||
    typeof pick.lang !== "string" ||
    !["en,ru", "en", "ru", "all"].includes(pick.lang)
  )
    throw new Error("Choose valid voice filters.");
  if (
    pick.pitch !== undefined &&
    (!Number.isInteger(pick.pitch) || Math.abs(Number(pick.pitch)) > 50)
  )
    throw new Error("Pitch must be between -50 and 50 Hz.");
  if (
    pick.ids !== undefined &&
    (!Array.isArray(pick.ids) ||
      !pick.ids.length ||
      !pick.ids.every((id) => typeof id === "string" && /^[\w-]+$/.test(id)))
  )
    throw new Error("Choose at least one voice.");
  return pick as Pick;
}
const scripts = new Set([
  "app",
  "state",
  "types",
  "http",
  "display",
  "filters",
  "voice-list",
  "voices",
  "playback",
  "events",
]);
const styles = new Set(["base", "form", "picker", "player"]);
// Copies of design files, kept equal to the snapshot by scripts/voice-design.ts.
const shared = new Set(["tokens", "web-button"]);
export function file(response: ServerResponse, path: string): boolean {
  const script = /^\/([\w-]+)\.js$/.exec(path)?.[1];
  const style = /^\/([\w-]+)\.css$/.exec(path)?.[1];
  const name =
    path === "/"
      ? "index.html"
      : script && scripts.has(script)
        ? `${script}.ts`
        : style && styles.has(style)
          ? `${style}.css`
          : style && shared.has(style)
            ? `vendor/${style}.css`
            : "";
  if (!name) return false;
  let text = readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");
  if (script) text = stripTypeScriptTypes(text);
  response.writeHead(200, {
    "content-type": `${script ? "text/javascript" : style ? "text/css" : "text/html"}; charset=utf-8`,
    "cache-control": "no-store",
  });
  response.end(text);
  return true;
}
