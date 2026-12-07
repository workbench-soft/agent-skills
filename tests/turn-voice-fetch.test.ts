import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { clip, fetchAll } from "../hooks/turn-voice/fetch.mts";

const quote = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;

function verifyUniqueClips(): void {
  const folder = mkdtempSync(join(tmpdir(), "turn-voice-fetch-"));
  try {
    const python = join(folder, "python");
    const batch = join(folder, "batch.mjs");
    const payload = join(folder, "payload.json");
    const fallback = join(folder, "fallback.txt");
    const tts = join(folder, "tts.mjs");
    const launcher = `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(batch)} "$3"\n`;
    writeFileSync(python, launcher);
    chmodSync(python, 0o755);
    const batchLines = [
      `import { readFileSync, writeFileSync } from "node:fs";`,
      `const jobs = JSON.parse(readFileSync(process.argv[2], "utf8"));`,
      `writeFileSync(${JSON.stringify(payload)}, JSON.stringify(jobs));`,
      `for (const job of jobs) if (job.text !== "fallback") writeFileSync(job.out, job.text);`,
      "",
    ];
    writeFileSync(batch, batchLines.join("\n"));
    const ttsLines = [
      `#!${python}`,
      `import { appendFileSync, writeFileSync } from "node:fs";`,
      "const args = process.argv;",
      `const text = args[args.indexOf("--text") + 1];`,
      `appendFileSync(${JSON.stringify(fallback)}, text + "\\n");`,
      `writeFileSync(args[args.indexOf("--write-media") + 1], text);`,
      "",
    ];
    writeFileSync(tts, ttsLines.join("\n"));
    const first = clip(folder, "repeat", "voice-a");
    const different = clip(folder, "repeat", "voice-b", "+5Hz", "+30%");
    const missed = clip(folder, "fallback", "voice-a");
    const clips = [first, missed, first, different, missed, first];
    const original = clips.map((item) => item.file);
    const logs: string[] = [];
    assert.equal(fetchAll(clips, tts, (line) => logs.push(line)), true);
    const expectedJobs = [
      { text: "repeat", voice: "voice-a", pitch: "+0Hz", rate: "+0%", out: first.file },
      { text: "fallback", voice: "voice-a", pitch: "+0Hz", rate: "+0%", out: missed.file },
      { text: "repeat", voice: "voice-b", pitch: "+5Hz", rate: "+30%", out: different.file },
    ];
    const actualJobs: unknown = JSON.parse(readFileSync(payload, "utf8"));
    assert.deepEqual(actualJobs, expectedJobs);
    assert.deepEqual(clips.map((item) => item.file), original);
    const actualTexts = clips.map((item) => readFileSync(item.file, "utf8"));
    const expectedTexts = clips.map((item) => item.text);
    assert.deepEqual(actualTexts, expectedTexts);
    assert.equal(readFileSync(fallback, "utf8"), "fallback\n");
    assert.match(logs[0], /fetched 3 clips/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const options = { skip: process.platform === "win32" };
test("fetch unique clips with fallback", options, verifyUniqueClips);
