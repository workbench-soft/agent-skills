import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const rules = readFileSync(new URL("../workflow.instructions.md", import.meta.url), "utf8");

test("the shared rule requests merge before optional CI", () => {
  assert.match(rules, /MUST request an immediate merge/);
  assert.match(rules, /without waiting\s+for optional branch CI/);
});

test("manual browser and device acceptance never blocks merge", () => {
  const manual = rules.match(/- \*\*Manual checks\*\*[\s\S]*?(?=\n- \*\*Clean on touch\*\*)/)?.[0];
  assert.ok(manual);
  assert.doesNotMatch(manual, /before (the )?merge/i);
  assert.match(manual, /follow an immediate GitHub-permitted merge/);
  assert.match(manual, /before production publication/);
});
