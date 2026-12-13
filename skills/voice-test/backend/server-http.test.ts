// The server answers its own page only, so another site or a rebound DNS name can't drive it.
//   mise run test
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { request, type IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { body } from "../ui/server-http.ts";

const server = spawn(
  process.execPath,
  [fileURLToPath(new URL("../ui/server.ts", import.meta.url)), "--no-open"],
  { env: { ...process.env, VOICE_TEST_SERVER: "1" }, stdio: ["ignore", "pipe", "ignore"] },
);
let base = "";

before(async () => {
  let out = "";
  for await (const chunk of server.stdout) {
    out += chunk;
    base = out.match(/http:\/\/\S+\//)?.[0] ?? "";
    if (base) break;
  }
});

after(() => server.kill());

function call(method: string, headers: Record<string, string>): Promise<number | undefined> {
  return new Promise((resolve, reject) =>
    request(`${base}api/stop`, { method, headers }, (res) => {
      res.resume();
      resolve(res.statusCode);
    })
      .on("error", reject)
      .end("{}"),
  );
}

test("the page's own POST goes through", async () => {
  const origin = base.slice(0, -1);
  assert.equal(await call("POST", { origin, "content-type": "application/json" }), 200);
});

test("another site's POST gets 403", async () => {
  const headers = { origin: "https://evil.example", "content-type": "text/plain" };
  assert.equal(await call("POST", headers), 403);
});

test("a rebound DNS name gets 403", async () => {
  assert.equal(await call("POST", { host: "evil.example" }), 403);
});

test("a new event connection receives current idle state without needing an event", async () => {
  const controller = new AbortController();
  const response = await fetch(`${base}api/events`, { signal: controller.signal });
  try {
    const chunk = await response.body!.getReader().read();
    const text = new TextDecoder().decode(chunk.value);
    const event = JSON.parse(text.replace(/^data: /, "").trim());
    assert.equal(event.type, "state");
    assert.equal(event.state.playing, false);
    const stopped = await fetch(`${base}api/stop`, { method: "POST" }).then((result) =>
      result.json(),
    );
    assert.equal(stopped.playing, false);
    assert.equal(stopped.session, event.state.session);
  } finally {
    controller.abort();
  }
});

test("invalid filters fail before a player starts", async () => {
  const response = await fetch(`${base}api/play`, {
    method: "POST",
    body: JSON.stringify({ groups: [] }),
  });
  assert.equal(response.status, 500);
  const state = await fetch(`${base}api/state`).then((result) => result.json());
  assert.equal(state.playing, false);
});

for (const invalid of [{ groups: [["female"]] }, { line: ["en"] }, { lang: ["en"] }]) {
  test(`rejects non-string voice filters: ${Object.keys(invalid).join(",")}`, async () => {
    const payload = { groups: ["female"], line: "en", lang: "en", ...invalid };
    const request = Readable.from([JSON.stringify(payload)]) as unknown as IncomingMessage;
    await assert.rejects(body(request), /Choose valid voice filters/);
  });
}
