import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { close, entries, open, rulesFixture } from "./helpers/rules-install.ts";

const malformed = {
  "missing close": [open, "old"],
  "missing open": ["old", close],
  reversed: [close, "between", open],
  "duplicate opening": [open, open, "old", close],
  "duplicate closing": [open, "old", close, close],
  nested: [open, "outer", open, "inner", close, close],
  "duplicate blocks": [open, "old", close, "user middle", open, "old", close],
};

for (const entry of entries) {
  test(`${entry}: malformed markers leave the entire file and other context untouched`, (t) => {
    const fixture = rulesFixture(t);
    const file = fixture.file(entry);
    for (const eol of ["\n", "\r\n"]) {
      for (const [kind, markers] of Object.entries(malformed)) {
        const before = ["# User prefix", ...markers, "# User suffix without newline"].join(eol);
        writeFileSync(file, before);
        for (const args of [
          ["--lang", "English"],
          ["--uninstall", "--yes"],
        ]) {
          const result = fixture.run(...args);
          assert.equal(result.error, undefined);
          assert.notEqual(result.status, 0, `${entry}: ${kind}: ${args}`);
          assert.match(result.stderr, /malformed agent-skills rules block/);
          assert.equal(readFileSync(file, "utf8"), before);
          assert.equal(existsSync(join(fixture.userHome, ".agents")), false);
        }
      }
    }
  });

  test(`${entry}: refresh handles CRLF once and removal keeps user content`, (t) => {
    const fixture = rulesFixture(t);
    const file = fixture.file(entry);
    const prefix = "# User prefix\r\n";
    const suffix = "# User suffix without newline";
    writeFileSync(file, `${prefix}${open}\r\nold\r\n${close}\r\n${suffix}`);
    const first = fixture.run("--lang", "English");
    assert.equal(first.status, 0, first.stderr);
    const refreshed = readFileSync(file, "utf8");
    assert.equal(refreshed.split(open).length - 1, 1);
    assert.equal(refreshed.split(close).length - 1, 1);
    assert.equal(refreshed.includes("old"), false);
    assert.ok(refreshed.startsWith(prefix + open));
    assert.ok(refreshed.endsWith(suffix));
    assert.equal(/(?<!\r)\n/.test(refreshed), false);
    assert.equal(fixture.run("--lang", "English").status, 0);
    assert.equal(readFileSync(file, "utf8"), refreshed);
    assert.equal(fixture.run("--uninstall", "--yes").status, 0);
    assert.equal(readFileSync(file, "utf8"), prefix + suffix);
  });
}

test("stripping preserves original outside bytes with or without a trailing newline", (t) => {
  const fixture = rulesFixture(t);
  const file = fixture.file(entries[0]);
  for (const eol of ["\n", "\r\n"]) {
    for (const ending of ["", eol]) {
      writeFileSync(file, `before${eol}${open}${eol}old${eol}${close}${eol}after${ending}`);
      assert.equal(fixture.strip(file).status, 0);
      assert.equal(readFileSync(file, "utf8"), `before${eol}after${ending}`);
      writeFileSync(file, `before${eol}${open}${eol}old${eol}${close}${ending}`);
      assert.equal(fixture.strip(file).status, 0);
      assert.equal(readFileSync(file, "utf8"), `before${eol}`);
    }
  }
});
