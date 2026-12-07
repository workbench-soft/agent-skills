import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { clip, fetchAll } from "../hooks/turn-voice/fetch.mts";

const quote = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;

test(
  "repeated missing clips are synthesized once without losing distinct voices or fallback",
  { skip: process.platform === "win32" },
  () => {
    const folder = mkdtempSync(join(tmpdir(), "turn-voice-fetch-"));
    try {
      const python = join(folder, "python");
      const batch = join(folder, "batch.mjs");
      const payload = join(folder, "payload.json");
      const fallback = join(folder, "fallback.txt");
      const tts = join(folder, "tts.mjs");
      writeFileSync(python, `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(batch)} "$3"\n`);
      chmodSync(python, 0o755);
      writeFileSync(
        batch,
        `import { readFileSync, writeFileSync } from "node:fs";\n` +
          `const jobs = JSON.parse(readFileSync(process.argv[2], "utf8"));\n` +
          `writeFileSync(${JSON.stringify(payload)}, JSON.stringify(jobs));\n` +
          `for (const job of jobs) if (job.text !== "fallback") writeFileSync(job.out, job.text);\n`,
      );
      writeFileSync(
        tts,
        `#!${python}\nimport { appendFileSync, writeFileSync } from "node:fs";\n` +
          `const args = process.argv;\nconst text = args[args.indexOf("--text") + 1];\n` +
          `appendFileSync(${JSON.stringify(fallback)}, text + "\\n");\n` +
          `writeFileSync(args[args.indexOf("--write-media") + 1], text);\n`,
      );
      const first = clip(folder, "repeat", "voice-a");
      const different = clip(folder, "repeat", "voice-b", "+5Hz", "+30%");
      const missed = clip(folder, "fallback", "voice-a");
      const clips = [first, missed, first, different, missed, first];
      const original = clips.map((item) => item.file);
      const logs: string[] = [];
      assert.equal(fetchAll(clips, tts, (line) => logs.push(line)), true);
      assert.deepEqual(JSON.parse(readFileSync(payload, "utf8")), [
        { text: "repeat", voice: "voice-a", pitch: "+0Hz", rate: "+0%", out: first.file },
        { text: "fallback", voice: "voice-a", pitch: "+0Hz", rate: "+0%", out: missed.file },
        { text: "repeat", voice: "voice-b", pitch: "+5Hz", rate: "+30%", out: different.file },
      ]);
      assert.deepEqual(clips.map((item) => item.file), original);
      assert.deepEqual(
        clips.map((item) => readFileSync(item.file, "utf8")),
        clips.map((item) => item.text),
      );
      assert.equal(readFileSync(fallback, "utf8"), "fallback\n");
      assert.match(logs[0], /fetched 3 clips/);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  },
);
