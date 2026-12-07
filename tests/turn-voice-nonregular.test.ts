import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const options = { skip: process.platform === "win32" };
const readers = [
  { module: "transcript.mts", name: "tail", expected: '""' },
  { module: "title.mts", name: "transcriptTitle", expected: "undefined" },
];

for (const reader of readers) {
  test(`${reader.name} ignores a FIFO without a writer`, options, () => {
    const folder = mkdtempSync(join(tmpdir(), "turn-voice-fifo-"));
    try {
      const fifo = join(folder, "transcript");
      const link = join(folder, "link");
      execFileSync("mkfifo", [fifo], { timeout: 5000 });
      symlinkSync(fifo, link);
      const url = new URL(`../hooks/turn-voice/${reader.module}`, import.meta.url);
      const source = `import assert from "node:assert/strict";
import { ${reader.name} } from ${JSON.stringify(url.href)};
for (const path of process.argv.slice(1)) assert.equal(${reader.name}(path), ${reader.expected});`;
      const result = spawnSync(
        process.execPath,
        ["--experimental-strip-types", "--input-type=module", "-e", source, fifo, link],
        { timeout: 5000, encoding: "utf8" },
      );
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
}
