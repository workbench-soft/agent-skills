import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { transcriptTitle } from "../hooks/turn-voice/title.mts";
import { taskTitle } from "../hooks/turn-voice/voice.mts";

function previous(path: string): string | undefined {
  let title: string | undefined;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (!line.includes('"customTitle"')) continue;
    try {
      const value = JSON.parse(line).customTitle;
      if (typeof value === "string") title = value;
    } catch {}
  }
  return title;
}

test("reverse lookup agrees with the previous title selection", () => {
  const folder = mkdtempSync(join(tmpdir(), "turn-voice-title-"));
  const file = join(folder, "transcript.jsonl");
  const title = JSON.stringify({ customTitle: "\u0422\u0435\u0441\u0442 \u{1f680}\u6f22" });
  const old = '{"customTitle":"earlier"}';
  const large = JSON.stringify({ text: "x".repeat(200000) });
  const fixtures = [
    "",
    title,
    `${old}\r\n${title}\r\n`,
    `${old}\n${large}\n${title}`,
    `${title}\n${large}\n`,
    `${old}\n{"customTitle":null}\n{"customTitle":4}\n{"customTitle":`,
    `${old}\n{"customTitle":""}\n`,
    `${old}\n${JSON.stringify({ customTitle: "\u{1f680}".repeat(80000) })}`,
    `${old}\n${JSON.stringify({ text: '"customTitle"' })}\n`,
    `null\n[]\n${large}`,
    Buffer.concat([Buffer.from('{"customTitle":"'), Buffer.from([0xe4, 0xe2]), Buffer.from('"}')]),
  ];
  try {
    for (const fixture of fixtures) {
      writeFileSync(file, fixture);
      assert.equal(transcriptTitle(file), previous(file));
    }
    for (let offset = 0; offset < 24; offset++) {
      const tail = "x".repeat(65536 - title.length + offset);
      writeFileSync(file, `${old}\n${title}\n${tail}`);
      assert.equal(transcriptTitle(file), previous(file));
    }
    assert.equal(transcriptTitle(folder), undefined);
    assert.equal(transcriptTitle(join(folder, "missing")), undefined);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("the hook keeps title cleaning and session-title fallback", () => {
  const folder = mkdtempSync(join(tmpdir(), "turn-voice-title-"));
  const file = join(folder, "transcript.jsonl");
  try {
    writeFileSync(file, JSON.stringify({ customTitle: "  \u2705 Fix login  " }));
    assert.equal(taskTitle({ transcript_path: file }), "Fix login");
    assert.equal(taskTitle({ session_title: "  \u2705 Kimi title  " }), "Kimi title");
    assert.equal(
      taskTitle({ transcript_path: join(folder, "missing"), session_title: "Kimi" }),
      undefined,
    );
    writeFileSync(file, '{"customTitle":""}');
    assert.equal(taskTitle({ transcript_path: file }), "");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
