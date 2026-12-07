import assert from "node:assert/strict";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { transcriptTitle } from "../hooks/turn-voice/title.mts";
import { tail } from "../hooks/turn-voice/transcript.mts";

const record = '{"type":"assistant","customTitle":"Fix login"}';
const readers = [
  { name: "tail", read: tail, expected: record.slice(1) },
  { name: "transcriptTitle", read: transcriptTitle, expected: "Fix login" },
];

for (const reader of readers) {
  test(`${reader.name} preserves the result when closing the transcript fails`, (context) => {
    const folder = fs.mkdtempSync(join(tmpdir(), "turn-voice-close-"));
    const file = join(folder, "transcript.jsonl");
    const close = fs.closeSync;
    try {
      fs.writeFileSync(file, record);
      const failure = context.mock.method(fs, "closeSync", (descriptor: number) => {
        close(descriptor);
        throw new Error("simulated close failure");
      });
      syncBuiltinESMExports();
      try {
        assert.equal(reader.read(file), reader.expected);
        assert.equal(failure.mock.callCount(), 1);
      } finally {
        failure.mock.restore();
        syncBuiltinESMExports();
      }
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  });
}
