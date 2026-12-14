import assert from "node:assert/strict";
import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { test } from "node:test";
import { body } from "../ui/server-http.ts";

function parse(selection: Record<string, unknown>) {
  const payload = { groups: ["female"], line: "en", lang: "en", ...selection };
  const request = Readable.from([JSON.stringify(payload)]) as unknown as IncomingMessage;
  return body(request);
}

test("accepts both pitch limits and zero without changing explicit voice IDs", async () => {
  const ids = ["en-US-AvaNeural", "ru-RU-SvetlanaNeural"];
  for (const pitch of [-50, 0, 50]) {
    assert.deepEqual(await parse({ pitch, ids }), {
      groups: ["female"],
      line: "en",
      lang: "en",
      pitch,
      ids,
    });
  }
});

test("rejects pitch outside the integer range", async () => {
  for (const pitch of [-51, 51, 0.5, "0", null]) {
    await assert.rejects(parse({ pitch }), /Pitch must be between -50 and 50 Hz/);
  }
});

test("rejects empty, malformed and non-string explicit voice IDs", async () => {
  for (const ids of [[], [""], ["en US"], ["../voice"], [7], "en-US-AvaNeural", null]) {
    await assert.rejects(parse({ ids }), /Choose at least one voice/);
  }
});

test("accepts omitted optional pitch and voice IDs", async () => {
  assert.deepEqual(await parse({}), { groups: ["female"], line: "en", lang: "en" });
});
