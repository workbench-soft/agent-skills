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

test("plain prose with no key word passes", () => {
  const result = check(["A reason for the rule.", "", "- A description."].join("\n"));
  assert.equal(result.status, 0, result.stderr);
});

test("malformed backtick info strings do not hide subsequent prose", () => {
  const result = check(["```MUST `bad`", "", "Prose that should fail."].join("\n"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:3 lowercase key word/);
});

test("valid fences ignore examples until a matching sufficiently long closer", () => {
  const result = check(
    ["````markdown", "```", "~~~", "````not a closer", "should", "`````", "MUST pass."].join("\n"),
  );
  assert.equal(result.status, 0, result.stderr);
});

test("tilde fence info strings allow backticks and restore prose checking", () => {
  const result = check(["~~~ `example`", "should", "~~~", "Prose that should fail."].join("\n"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:4 lowercase key word/);
});

test("checks each list item independently", () => {
  const result = check(
    ["- MUST pass.", "- An item that should fail.", "- SHOULD pass."].join("\n"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:2 lowercase key word/);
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
    ["---", "description: generated metadata", "---", "", "Prose that should fail."].join("\r\n"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:5 lowercase key word/);
  assert.doesNotMatch(result.stderr, /sample\.md:2 /);
});

test("managed blocks do not suppress checks before or after them", () => {
  const result = check(
    [
      "Prose that should fail before.",
      "<!-- BEGIN: generated -->",
      "Generated content that should pass.",
      "<!-- END: generated -->",
      "Prose that should fail after.",
    ].join("\n"),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /sample\.md:1 lowercase key word/);
  assert.match(result.stderr, /sample\.md:5 lowercase key word/);
  assert.doesNotMatch(result.stderr, /sample\.md:3 /);
});
