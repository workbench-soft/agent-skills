import assert from "node:assert/strict";
import childProcess, { type ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import { syncBuiltinESMExports } from "node:module";
import { PassThrough } from "node:stream";
import { after, mock, test } from "node:test";

const processes: ChildProcess[] = [];
mock.method(process, "kill", () => true);
mock.method(childProcess, "spawn", (command: string) => {
  const process = Object.assign(new EventEmitter(), {
    pid: 123,
    stdout: new PassThrough(),
    stderr: new PassThrough(),
    kill: () => true,
  }) as unknown as ChildProcess;
  if (command === "taskkill") queueMicrotask(() => process.emit("close", 0));
  else processes.push(process);
  return process;
});
syncBuiltinESMExports();
const { play, stop } = await import("./player-control.ts");
const { snapshot } = await import("./player-state.ts");
after(() => {
  mock.restoreAll();
  syncBuiltinESMExports();
});
const pick = { line: "en", groups: ["female"], lang: "en", ids: ["en-US-AvaNeural"] };

test("a second Play cannot replace active audio and Stop waits for process exit", async () => {
  const started = play(pick);
  const process = processes[0];
  assert.equal(started.playing, true);
  assert.throws(() => play(pick), /already playing/);
  const stopped = stop();
  assert.equal(snapshot().playing, true);
  assert.equal(snapshot().phase, "stopping");
  process.emit("close", 0);
  assert.equal((await stopped).playing, false);
  assert.equal(snapshot().phase, "idle");
});

test("a missing player reports failure and a later request can recover", () => {
  play(pick);
  const process = processes.at(-1)!;
  process.emit("error", new Error("fixture executable missing"));
  process.emit("close", 1);
  assert.equal(snapshot().playing, false);
  assert.match(snapshot().error!, /fixture executable missing/);
  play(pick);
  const next = processes.at(-1)!;
  next.stdout!.emit("data", "   1  en-US-AvaNeural\n");
  assert.match(snapshot().lastLine, /AvaNeural/);
  next.emit("close", 0);
  assert.equal(snapshot().phase, "idle");
  assert.equal(snapshot().error, null);
});
