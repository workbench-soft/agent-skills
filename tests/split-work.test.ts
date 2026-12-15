import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("every repository change activates split-work through both delivery entry points", () => {
  assert.match(
    read("workflow.instructions.md"),
    /MUST load \[split-work\]\(skills\/split-work\/SKILL\.md\) before/,
  );
  assert.match(
    read("skills/ship-change/SKILL.md"),
    /MUST load \[split-work\]\(\.\.\/split-work\/SKILL\.md\)/,
  );
});

test("split-work is discoverable through the shared skill catalog", () => {
  const catalog = JSON.parse(read("skills/index.json"));
  const skill = catalog.shared.find((entry: { name: string }) => entry.name === "split-work");
  assert.equal(skill?.path, "skills/split-work/SKILL.md");
  assert.match(skill.description, /every repository change/);
  assert.match(skill.description, /cloud and delegated tasks/);
});

test("split-work preserves immediate guarded delivery and required protections", () => {
  const skill = read("skills/split-work/SKILL.md");
  assert.match(skill, /immediately attempt a guarded merge/);
  assert.match(skill, /Required repository protections, approvals and checks MUST remain enforced/);
  assert.match(skill, /The agent MUST merge ready parents in dependency order/);
});
