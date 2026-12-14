import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { close, entries, open, rulesFixture } from "./helpers/rules-install.ts";

test("only exact whole-line markers identify a managed rules block", (t) => {
  const fixture = rulesFixture(t);
  const file = fixture.file(entries[0]);
  for (const eol of ["\n", "\r\n"]) {
    for (const ending of ["", eol]) {
      const prefix = [`Example: ${open}`, `  ${open}`, `${close} `].join(eol) + eol;
      const suffix = [`Example: ${close}`, `${open} `, `  ${close}`].join(eol) + ending;
      const original = prefix + suffix;
      writeFileSync(file, original);
      const noBlock = fixture.strip(file);
      assert.equal(noBlock.status, 0, noBlock.stderr);
      assert.equal(readFileSync(file, "utf8"), original);

      const managed = [open, "old managed text", close, ""].join(eol);
      writeFileSync(file, prefix + managed + suffix);
      const stripped = fixture.strip(file);
      assert.equal(stripped.status, 0, stripped.stderr);
      assert.equal(readFileSync(file, "utf8"), original);
    }
  }
});
