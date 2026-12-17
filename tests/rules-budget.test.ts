import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Every agent session loads these files, so detail for one job goes in a skill.
const budgets = {
  "workflow.instructions.md": 13_000,
  "code.instructions.md": 7_500,
  "writing-style.instructions.md": 2_500,
};

for (const [name, budget] of Object.entries(budgets)) {
  test(`${name} stays within its size budget`, () => {
    const text = readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
    const size = Buffer.byteLength(text.replaceAll("\r\n", "\n"));
    assert.ok(size <= budget, `${size} bytes, the budget is ${budget}: move detail to a skill`);
  });
}
