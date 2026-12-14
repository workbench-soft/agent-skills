import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSkillMetadata } from "../scripts/skill-catalog.ts";

const parse = (name: string, description: string) =>
  parseSkillMetadata(
    `---\nname: ${name}\ndescription: '${description}'\n---\n`,
    `skills/${name}/SKILL.md`,
  );

test("catalog accepts metadata at the documented parser limits", () => {
  const name = "a".repeat(64);
  const description = "x".repeat(480);
  assert.deepEqual(parse(name, description), {
    name,
    description,
    path: `skills/${name}/SKILL.md`,
  });
});

test("catalog rejects oversized names and empty descriptions", () => {
  assert.throws(() => parse("a".repeat(65), "Trigger"), /name differs/);
  assert.throws(() => parse("sample", ""), /invalid description/);
});

test("catalog requires lowercase kebab-case names even when the folder matches", () => {
  assert.equal(parse("sample-2", "Trigger").name, "sample-2");
  for (const name of ["Sample", "sample_name", "sample--name", "sample-"]) {
    assert.throws(() => parse(name, "Trigger"), /name differs/);
  }
});
