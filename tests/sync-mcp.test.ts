import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../agents/sync-mcp.mts", import.meta.url));

for (const existing of [false, true]) {
  const name = existing ? "MCP sync retains existing file modes" : "MCP sync creates private files";
  test(name, (t) => {
    const root = mkdtempSync(join(tmpdir(), "sync-mcp-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const claude = join(root, "claude.json");
    const codex = join(root, "codex", "config.toml");
    const kimi = join(root, "kimi", "mcp.json");
    mkdirSync(join(root, "codex"));
    mkdirSync(join(root, "kimi"));
    writeFileSync(
      claude,
      JSON.stringify({
        mcpServers: {
          fixture: { url: "https://example.invalid/mcp", headers: { Authorization: "test-only" } },
        },
      }),
    );
    const mask = process.platform === "win32" ? undefined : process.umask(0o022);
    try {
      if (existing) {
        writeFileSync(codex, 'model = "gpt"\n', { mode: 0o640 });
        writeFileSync(kimi, "{}\n", { mode: 0o640 });
      }
      const result = spawnSync(process.execPath, [script, claude, codex, kimi], {
        encoding: "utf8",
        timeout: 30_000,
      });
      assert.equal(result.status, 0, result.stderr);
      assert.match(readFileSync(codex, "utf8"), /"Authorization" = "test-only"/);
      assert.equal(
        JSON.parse(readFileSync(kimi, "utf8")).mcpServers.fixture.headers.Authorization,
        "test-only",
      );
      if (existing) assert.match(readFileSync(codex, "utf8"), /model = "gpt"/);
      if (process.platform !== "win32") {
        const mode = existing ? 0o640 : 0o600;
        assert.equal(statSync(codex).mode & 0o777, mode);
        assert.equal(statSync(kimi).mode & 0o777, mode);
      }
    } finally {
      if (mask !== undefined) process.umask(mask);
    }
  });
}
