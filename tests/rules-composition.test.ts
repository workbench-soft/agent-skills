import assert from "node:assert/strict";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { close, entries, open, rulesFixture } from "./helpers/rules-install.ts";

const privateBlock = [
  "<!-- agent-skills-private: workflow rules -->",
  "Read the private additions from their configured source.",
  "<!-- agent-skills-private: end -->",
].join("\n");
const workspaceBlock = [
  "<!-- workbench-soft docs -->",
  "Read the workspace conventions for applicable repositories.",
  "<!-- workbench-soft docs: end -->",
].join("\n");
const outside = (text: string) =>
  text.replace(new RegExp(`${open}[\\s\\S]*?${close}(?:\\r?\\n|$)`), "");

test("public updates preserve private/workspace blocks, personal bytes and insertion order", (t) => {
  const fixture = rulesFixture(t);
  const read = (entry: string) => readFileSync(fixture.file(entry), "utf8");
  for (const entry of entries) {
    writeFileSync(fixture.file(entry), "# Personal instructions\r\nKeep this sentence.\r\n");
  }
  assert.equal(fixture.run("--lang", "English").status, 0);
  for (const entry of entries) {
    appendFileSync(fixture.file(entry), `${privateBlock}\n\n${workspaceBlock}\nPersonal footer`);
  }
  const first = new Map(entries.map((entry) => [entry, read(entry)]));
  for (let cycle = 0; cycle < 3; cycle++) {
    const result = fixture.run("--lang", "English");
    assert.equal(result.status, 0, result.stderr);
    for (const entry of entries) assert.equal(read(entry), first.get(entry));
  }

  // A new shared rule exercises an actual payload update between other owners' blocks.
  const installer = join(fixture.source, "install.sh");
  writeFileSync(
    installer,
    readFileSync(installer, "utf8").replace(
      'rule_names="writing-style.instructions.md workflow.instructions.md code.instructions.md"',
      'rule_names="writing-style.instructions.md workflow.instructions.md code.instructions.md discovery.instructions.md"',
    ),
  );
  writeFileSync(join(fixture.source, "discovery.instructions.md"), "Additional guidance.\n");
  assert.equal(fixture.run("--lang", "English").status, 0);
  const updated = new Map(entries.map((entry) => [entry, read(entry)]));
  for (const entry of entries) {
    const text = updated.get(entry)!;
    assert.ok(text.includes("discovery.instructions.md"));
    assert.equal(outside(text), outside(first.get(entry)!));
    assert.ok(text.indexOf(open) < text.indexOf(privateBlock));
    assert.ok(text.indexOf(privateBlock) < text.indexOf(workspaceBlock));
  }
  for (let cycle = 0; cycle < 2; cycle++) {
    assert.equal(fixture.run("--lang", "English").status, 0);
    for (const entry of entries) assert.equal(read(entry), updated.get(entry));
  }
  assert.equal(fixture.run("--uninstall", "--yes").status, 0);
  for (const entry of entries) assert.equal(read(entry), outside(first.get(entry)!));
});
