import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../claude/install-permissions.mts", import.meta.url));
const sessionRules = ["mcp__ccd_session__start_session", "mcp__ccd_session__hand_off_to_session"];

test("session rules install once and uninstall beside the person's own rule", () => {
  const home = mkdtempSync(join(tmpdir(), "install-permissions-"));
  try {
    mkdirSync(join(home, ".claude"));
    const settings = join(home, ".claude", "settings.json");
    writeFileSync(settings, JSON.stringify({ permissions: { allow: ["Bash(ls:*)"] } }));
    const run = (...flags: string[]): string[] => {
      const codex = join(home, ".codex", "rules", "agent-skills.rules");
      const result = spawnSync(process.execPath, [script, settings, codex, ...flags], {
        encoding: "utf8",
      });
      assert.equal(result.status, 0, result.stderr);
      return JSON.parse(readFileSync(settings, "utf8")).permissions.allow;
    };
    run();
    const allow = run();
    for (const rule of sessionRules)
      assert.equal(allow.filter((entry) => entry === rule).length, 1, rule);
    assert.ok(allow.includes("Bash(ls:*)"));
    assert.deepEqual(run("--uninstall"), ["Bash(ls:*)"]);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
