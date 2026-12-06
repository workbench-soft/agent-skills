import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { tail } from "../hooks/turn-voice/transcript.mts";

test("bounded transcript reads preserve Unicode suffixes and the last marker", () => {
  const folder = mkdtempSync(join(tmpdir(), "turn-voice-tail-"));
  const file = join(folder, "transcript.jsonl");
  const markers = ['"type":"assistant"', '"role":"user"'];
  const fixtures = [
    "",
    'a short reply {"type":"assistant","text":"done"}',
    "ascii".repeat(70000),
    "Привет".repeat(70000),
    "漢字語".repeat(70000),
    "😀🦋e\u0301".repeat(70000),
    Buffer.concat([Buffer.alloc(300000, 0xe4), Buffer.from([0xe2, 0x82])]),
  ];
  try {
    for (const input of fixtures) {
      for (const marker of markers) {
        for (const ending of ["", `\n{${marker},"text":"first"}\n{${marker},"text":"✅ done"}`]) {
          writeFileSync(file, Buffer.concat([Buffer.from(input), Buffer.from(ending)]));
          const previous = readFileSync(file, "utf8").slice(-65536);
          const index = previous.lastIndexOf(marker);
          assert.equal(tail(file, marker), index < 0 ? previous : previous.slice(index));
        }
      }
    }
    assert.equal(tail(undefined), "");
    assert.equal(tail(join(folder, "missing")), "");
    assert.equal(tail(folder), "");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
