import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const source = readFileSync(new URL("../install.sh", import.meta.url), "utf8");
const relink = source.match(/^install_relink_hooks\(\) \{\r?\n[\s\S]*?^\}/m)?.[0];
const native = (path: string) => path.replaceAll("\\", "/");

for (const name of ["ordinary path", "owner's skills", "a'b'c", "literal $value; path", "café"]) {
  test("relink hook invokes the exact installer: " + name, (t) => {
    assert.ok(relink, "installer relink function exists");
    const temp = mkdtempSync(join(tmpdir(), "relink-hook-"));
    t.after(() => rmSync(temp, { recursive: true, force: true }));
    const root = join(temp, name);
    const hooks = join(temp, "hooks");
    const log = join(temp, "invoked");
    const installer = join(root, "install.sh");
    const managed = join(hooks, "post-merge");
    const foreign = join(hooks, "post-checkout");
    mkdirSync(root);
    mkdirSync(hooks);
    writeFileSync(installer, `#!/bin/sh\nprintf '%s' "$0" > "$RELINK_TEST_LOG"\n`);
    writeFileSync(foreign, "#!/bin/sh\n# foreign hook\n");
    const options = {
      encoding: "utf8" as const,
      timeout: 30_000,
      env: { ...process.env, RELINK_TEST_LOG: native(log), AGENT_SKILLS_HOOK: "" },
    };
    // Pass the script and paths without native Windows command-line quote processing.
    const setup =
      relink.replaceAll("\r\n", "\n") +
      `\nroot=$RELINK_TEST_ROOT; hooks_dir=$RELINK_TEST_HOOKS; git_hooks_path() { printf "%s\\n" "$hooks_dir"; }\n` +
      `hook_names="post-merge post-checkout"; hook_marker="# managed hook"; install_relink_hooks\n`;
    const create = spawnSync("sh", [], {
      ...options,
      input: setup,
      env: { ...options.env, RELINK_TEST_ROOT: native(root), RELINK_TEST_HOOKS: native(hooks) },
    });
    assert.equal(create.status, 0, create.stderr);
    assert.equal(readFileSync(foreign, "utf8"), "#!/bin/sh\n# foreign hook\n");
    const syntax = spawnSync("sh", ["-n", native(managed)], options);
    assert.equal(syntax.status, 0, syntax.stderr);
    const invoke = spawnSync("sh", [native(managed)], options);
    assert.equal(invoke.status, 0, invoke.stderr);
    assert.equal(readFileSync(log, "utf8"), native(installer));
    rmSync(log);
    const guarded = spawnSync("sh", [native(managed)], {
      ...options,
      env: { ...options.env, AGENT_SKILLS_HOOK: "1" },
    });
    assert.equal(guarded.status, 0, guarded.stderr);
    assert.equal(existsSync(log), false);
  });
}
