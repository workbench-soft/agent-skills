import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { close, entries, open, rulesFixture } from "./helpers/rules-install.ts";

test("native awk text output cannot change retained or generated instruction bytes", (t) => {
  const root = mkdtempSync(join(tmpdir(), "awk-text-mode-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = join(root, "bin");
  mkdirSync(bin);
  const real = spawnSync("sh", ["-c", "command -v awk"], { encoding: "utf8" });
  assert.equal(real.status, 0);
  const shim = join(bin, "awk");
  writeFileSync(
    shim,
    `#!/bin/sh
result_file=$(mktemp)
"$AGENT_TEST_REAL_AWK" "$@" >"$result_file"
result_code=$?
tr -d '\\r' <"$result_file"
rm -f "$result_file"
exit "$result_code"
`,
  );
  chmodSync(shim, 0o755);
  const fixture = rulesFixture(t, {
    PATH: `${bin}${delimiter}${process.env.PATH ?? ""}`,
    AGENT_TEST_REAL_AWK: real.stdout.trim(),
  });
  for (const entry of entries) {
    const file = fixture.file(entry);
    for (const prefixEol of ["\n", "\r\n"]) {
      for (const suffixEol of ["", "\n", "\r\n"]) {
        writeFileSync(file, `before${prefixEol}${open}\r\nold\r\n${close}\r\nafter${suffixEol}`);
        const stripped = fixture.strip(file);
        assert.equal(stripped.status, 0, stripped.stderr);
        assert.equal(readFileSync(file, "utf8"), `before${prefixEol}after${suffixEol}`);
      }
    }
    writeFileSync(file, `before\r\n${open}\r\nold\r\n${close}\r\nafter\r\n`);
  }

  // Each installer invocation visits every entry point.
  const refreshed = fixture.run("--lang", "English");
  assert.equal(refreshed.status, 0, refreshed.stderr);
  const read = (entry: string) => readFileSync(fixture.file(entry), "utf8");
  const after = new Map(entries.map((entry) => [entry, read(entry)]));
  for (const entry of entries) {
    const text = read(entry);
    assert.equal(/(?<!\r)\n/.test(text), false, entry);
    assert.equal(text.split(open).length - 1, 1, entry);
    assert.equal(text.split(close).length - 1, 1, entry);
    assert.ok(text.startsWith("before\r\n" + open), entry);
    assert.ok(text.endsWith("after\r\n"), entry);
  }
  const repeated = fixture.run("--lang", "English");
  assert.equal(repeated.status, 0, repeated.stderr);
  for (const entry of entries) assert.equal(read(entry), after.get(entry), entry);

  const removed = fixture.run("--uninstall", "--yes");
  assert.equal(removed.status, 0, removed.stderr);
  for (const entry of entries) assert.equal(read(entry), "before\r\nafter\r\n", entry);
});
