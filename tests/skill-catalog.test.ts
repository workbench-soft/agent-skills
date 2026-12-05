import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { parseSkillMetadata, renderCatalog } from "../scripts/skill-catalog.ts";

const skill = (name: string, description: string) =>
  `---\nname: ${name}\ndescription: ${description}\n---\n# Private body\nDo not index this body.\n`;

test("catalog decodes supported one-line metadata without reading body as metadata", () => {
  const parsed = parseSkillMetadata(
    skill("sample", "'Use the user''s task'"),
    "skills/sample/SKILL.md",
  );
  assert.deepEqual(parsed, {
    name: "sample",
    description: "Use the user's task",
    path: "skills/sample/SKILL.md",
  });
  assert.equal(
    parseSkillMetadata(skill("sample", '"One \\"quote\\""'), "skills/sample/SKILL.md").description,
    'One "quote"',
  );
});

test("catalog fails closed for missing, duplicate, multiline or misnamed metadata", () => {
  for (const text of [
    "# no frontmatter",
    "---\nname: sample\n---\n",
    skill("other", "'description'"),
    skill("sample", "|\n  folded description"),
    skill("sample", "'one'\ndescription: 'two'"),
    skill("sample", `'${"x".repeat(481)}'`),
  ])
    assert.throws(() => parseSkillMetadata(text, "skills/sample/SKILL.md"));
});

test("catalog separates shared and repo skills in stable name order", () => {
  const root = mkdtempSync(join(tmpdir(), "skill-catalog-"));
  try {
    for (const path of ["skills/z-last", "skills/a-first", ".agents/skills/repo-only"]) {
      mkdirSync(join(root, path), { recursive: true });
      writeFileSync(
        join(root, path, "SKILL.md"),
        skill(path.split("/").at(-1)!, "'Trigger words'"),
      );
    }
    const rendered = renderCatalog(root);
    const result = JSON.parse(rendered);
    assert.equal(result.version, 1);
    assert.deepEqual(
      result.shared.map((s: { name: string }) => s.name),
      ["a-first", "z-last"],
    );
    assert.equal(result.repository[0].path, ".agents/skills/repo-only/SKILL.md");
    assert.equal(rendered.includes("Private body"), false);
    assert.equal(rendered, renderCatalog(root));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("committed catalog matches the current source descriptions", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  assert.equal(
    readFileSync(new URL("../skills/index.json", import.meta.url), "utf8"),
    renderCatalog(root),
  );
});

test("catalog check rejects changed metadata until regeneration", () => {
  const root = mkdtempSync(join(tmpdir(), "catalog-drift-"));
  try {
    mkdirSync(join(root, "scripts"));
    mkdirSync(join(root, "skills/sample"), { recursive: true });
    const script = join(root, "scripts/skill-catalog.ts");
    writeFileSync(script, readFileSync(new URL("../scripts/skill-catalog.ts", import.meta.url)));
    const source = join(root, "skills/sample/SKILL.md");
    writeFileSync(source, skill("sample", "'First trigger'"));
    const run = (...args: string[]) =>
      spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(run().status, 0);
    assert.equal(run("--check").status, 0);
    writeFileSync(source, skill("sample", "'Changed trigger'"));
    const stale = run("--check");
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /stale/);
    assert.equal(run().status, 0);
    assert.equal(run("--check").status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
