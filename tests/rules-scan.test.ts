import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { close, entries, open, rulesFixture } from "./helpers/rules-install.ts";

const names = ["writing-style.instructions.md", "workflow.instructions.md", "code.instructions.md"];

test("one scan finds only missing references in order", (t) => {
  const fixture = rulesFixture(t);
  const file = fixture.file(entries[0]);
  const helper = join(fixture.source, "scripts/rules-block.sh").replaceAll("\\", "/");
  const scan = (path: string) => {
    const result = spawnSync(
      "sh",
      [
        "-c",
        'rules_open=$1; rules_close=$2; rule_names=$3; . "$4"; missing_rule_names "$5"',
        "rules-scan",
        open,
        close,
        names.join(" "),
        helper,
        path.replaceAll("\\", "/"),
      ],
      { encoding: "utf8", timeout: 30_000 },
    );
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim().split(/\s+/).filter(Boolean);
  };

  assert.deepEqual(scan(file), names);
  for (const eol of ["\n", "\r\n"]) {
    for (const ending of ["", eol]) {
      for (let mask = 0; mask < 8; mask++) {
        const manual = names.filter((_, i) => mask & (1 << i));
        const missing = names.filter((_, i) => !(mask & (1 << i)));
        const text = ["prefix", ...manual, open, ...names, close, "suffix"].join(eol) + ending;
        writeFileSync(file, text);
        assert.deepEqual(scan(file), missing);
        assert.equal(readFileSync(file, "utf8"), text);
      }
    }
  }
});

test("refresh keeps a manual reference and adds each other rule once", (t) => {
  const fixture = rulesFixture(t);
  const file = fixture.file(entries[0]);
  const manual = "Manual link: " + names[1];
  writeFileSync(file, [manual, open, ...names, close, "footer"].join("\r\n"));
  const result = fixture.run("--lang", "English");
  assert.equal(result.status, 0, result.stderr);
  const updated = readFileSync(file, "utf8");
  for (const name of names) assert.equal(updated.split(name).length, 2);
  assert.ok(updated.startsWith(manual + "\r\n"));
  assert.ok(updated.endsWith("footer"));
  assert.equal(fixture.run("--lang", "English").status, 0);
  assert.equal(readFileSync(file, "utf8"), updated);
});
