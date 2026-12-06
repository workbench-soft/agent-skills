import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import type { TestContext } from "node:test";

export const open = "<!-- agent-skills: writing rules -->";
export const close = "<!-- agent-skills: end -->";
export const entries = [
  ".claude/CLAUDE.md",
  ".codex/AGENTS.md",
  ".kimi-code/AGENTS.md",
  ".config/opencode/AGENTS.md",
];

export function rulesFixture(t: TestContext, extraEnv: Record<string, string> = {}) {
  const root = mkdtempSync(join(tmpdir(), "instruction-block-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, "source");
  const userHome = join(root, "home");
  const helper = join(source, "scripts/rules-block.sh");
  mkdirSync(dirname(helper), { recursive: true });
  mkdirSync(join(source, "skills/demo"), { recursive: true });
  writeFileSync(join(source, "skills/demo/SKILL.md"), "---\nname: demo\ndescription: test\n---\n");
  for (const file of ["install.sh", "scripts/rules-block.sh"]) {
    copyFileSync(new URL(`../../${file}`, import.meta.url), join(source, file));
  }
  for (const name of ["code", "workflow", "writing-style"]) {
    writeFileSync(join(source, `${name}.instructions.md`), "Shared guidance.\n");
  }
  for (const entry of entries) mkdirSync(dirname(join(userHome, entry)), { recursive: true });
  const native = (path: string) => path.replaceAll("\\", "/");
  const options = {
    encoding: "utf8" as const,
    timeout: 30_000,
    env: {
      ...process.env,
      ...extraEnv,
      HOME: native(userHome),
      CODEX_HOME: native(join(userHome, ".codex")),
      XDG_CONFIG_HOME: native(join(userHome, ".config")),
    },
  };
  return {
    source,
    userHome,
    file: (entry: string) => join(userHome, entry),
    run: (...args: string[]) =>
      spawnSync("sh", [native(join(source, "install.sh")), "--context-only", ...args], options),
    strip: (path: string) =>
      spawnSync(
        "sh",
        [
          "-c",
          'rules_open=$1; rules_close=$2; . "$3"; strip_rules_block "$4"',
          "rules-test",
          open,
          close,
          native(helper),
          native(path),
        ],
        options,
      ),
  };
}
