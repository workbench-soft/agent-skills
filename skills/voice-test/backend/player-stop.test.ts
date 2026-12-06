import assert from "node:assert/strict";
import type { ChildProcess } from "node:child_process";
import { EventEmitter, once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import { run, win } from "./player-process.ts";
import { stopChild } from "./player-stop.ts";

test("timed-out Stop retries release every close/error listener", async () => {
  const proc = new EventEmitter() as ChildProcess;
  for (let attempt = 0; attempt < 3; attempt++) {
    await assert.rejects(
      stopChild(proc, 10, async () => {}),
      /Stop is not confirmed/,
    );
    assert.equal(proc.listenerCount("close"), 0);
    assert.equal(proc.listenerCount("error"), 0);
  }
});

test("Stop ends the real playback process and its harmless descendant", async () => {
  const directory = await mkdtemp(join(tmpdir(), "voice-stop-tree-"));
  const beat = join(directory, "heartbeat.txt");
  const child = [
    "import pathlib, signal, sys, time",
    "signal.signal(signal.SIGTERM, signal.SIG_IGN)",
    "path = pathlib.Path(sys.argv[1])",
    "while True:",
    "    path.write_text(str(time.monotonic()))",
    "    time.sleep(0.02)",
  ].join("\n");
  const parent = [
    "import pathlib, subprocess, sys, time",
    `child = subprocess.Popen([sys.executable, '-c', ${JSON.stringify(child)}, sys.argv[1]])`,
    "while not pathlib.Path(sys.argv[1]).exists(): time.sleep(0.01)",
    "print(child.pid, flush=True)",
    "child.wait()",
  ].join("\n");
  const proc = run(["-c", parent, beat], true);
  const lines = createInterface({ input: proc.stdout! });
  const ready = new AbortController();
  const timeout = setTimeout(() => ready.abort(), 5000);
  let stopped = false;
  try {
    const [line] = await once(lines, "line", { signal: ready.signal });
    const pid = Number(line);
    assert.ok(Number.isSafeInteger(pid) && pid > 0);
    lines.close();
    await stopChild(proc);
    stopped = true;
    const finalBeat = await readFile(beat, "utf8");
    await delay(100);
    assert.equal(await readFile(beat, "utf8"), finalBeat);
    try {
      process.kill(pid, 0);
      if (win) assert.fail("The descendant still exists after taskkill completed");
      const status = await readFile(`/proc/${pid}/stat`, "utf8");
      assert.match(status, /\) Z /, "Only a terminated, unreaped descendant may remain");
    } catch (error) {
      if (
        !(
          error instanceof Error &&
          "code" in error &&
          ["ESRCH", "ENOENT"].includes(String(error.code))
        )
      )
        throw error;
    }
  } finally {
    clearTimeout(timeout);
    ready.abort();
    lines.close();
    if (!stopped) await stopChild(proc).catch(() => {});
    await rm(directory, { recursive: true, force: true });
  }
});
