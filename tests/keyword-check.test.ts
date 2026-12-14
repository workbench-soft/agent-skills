import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

function check(markdown: string) {
  const root = mkdtempSync(join(tmpdir(), "keyword-check-"));
  try {
    writeFileSync(join(root, "sample.md"), markdown);
    const script = fileURLToPath(new URL("../scripts/keyword-check.mts", import.meta.url));
    return spawnSync(process.execPath, [script, "sample.md"], { cwd: root, encoding: "utf8" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("malformed backtick info strings do not hide subsequent prose", () => {
  const result = check(["```MUST `bad`", "", "Unqualified prose."].join("\n"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:3 no MUST/);
});

test("valid fences ignore examples until a matching sufficiently long closer", () => {
  const result = check(
    ["````markdown", "```", "~~~", "````not a closer", "unqualified", "`````", "MUST pass."].join(
      "\n",
    ),
  );
  assert.equal(result.status, 0, result.stderr);
});

test("tilde fence info strings allow backticks and restore prose checking", () => {
  const result = check(["~~~ `example`", "unqualified", "~~~", "Unqualified prose."].join("\n"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:4 no MUST/);
});

test("checks each list item independently", () => {
  const result = check(["- MUST pass.", "- Missing a keyword.", "- SHOULD pass."].join("\n"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:2 no MUST/);
  assert.doesNotMatch(result.stderr, /sample\.md:(1|3) /);
});

test("rejects lowercase keywords in prose even with an uppercase keyword", () => {
  const result = check("The agent MUST check and should report.");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:1 lowercase key word/);
});

test("allows lowercase keywords in inline code and quoted examples", () => {
  const result = check('The agent MUST use `should` and "may" only as examples.');
  assert.equal(result.status, 0, result.stderr);
});

test("front matter ends at its closing delimiter on CRLF files", () => {
  const result = check(
    ["---", "description: generated metadata", "---", "", "Unqualified prose."].join("\r\n"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:5 no MUST/);
  assert.doesNotMatch(result.stderr, /sample\.md:2 /);
});

test("managed blocks do not suppress checks before or after them", () => {
  const result = check(
    [
      "Unqualified prose before.",
      "<!-- BEGIN: generated -->",
      "Unqualified generated content.",
      "<!-- END: generated -->",
      "Unqualified prose after.",
    ].join("\n"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:1 no MUST/);
  assert.match(result.stderr, /sample\.md:5 no MUST/);
  assert.doesNotMatch(result.stderr, /sample\.md:3 /);
});
