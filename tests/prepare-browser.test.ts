import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "prepare-browser-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const script = join(root, "prepare-browser.mts");
  const pkg = join(root, "node_modules", "playwright");
  mkdirSync(pkg, { recursive: true });
  copyFileSync(new URL("../a11y/prepare-browser.ts", import.meta.url), script);
  writeFileSync(join(pkg, "package.json"), '{"name":"playwright"}');
  writeFileSync(
    join(pkg, "cli.js"),
    "console.log(JSON.stringify(process.argv.slice(2)));\n" +
      "if (process.env.FAKE_EXIT === 'signal') process.kill(process.pid, 'SIGTERM');\n" +
      "else process.exitCode = Number(process.env.FAKE_EXIT);",
  );
  return (executable = "", exit: number | "signal" = 0) =>
    spawnSync(process.execPath, [script], {
      env: {
        ...process.env,
        PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: executable,
        FAKE_EXIT: String(exit),
      },
      encoding: "utf8",
      timeout: 15_000,
    });
}

test("browser preparation installs only the headless Chromium shell", (t) => {
  const result = fixture(t)();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ["install", "--only-shell", "chromium"]);
});

test("a supplied Chromium executable skips the download", (t) => {
  const result = fixture(t)("custom-browser", 1);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
});

test("a failed browser install still fails preparation", (t) => {
  const result = fixture(t)("", 7);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Chromium installation failed \(7\)/);
});

test(
  "a terminated Chromium installer fails preparation",
  { skip: process.platform === "win32" },
  (t) => {
    const result = fixture(t)("", "signal");
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Chromium installation failed/);
  },
);
