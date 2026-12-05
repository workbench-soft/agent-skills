import type { ChildProcess } from "node:child_process";
import { stopChild } from "./player-stop.ts";
import { run, scriptArgs, python } from "./player-process.ts";
import { send, snapshot, update } from "./player-state.ts";
import type { Pick, Playback } from "../ui/types.ts";
let player: ChildProcess | undefined;
let stopping: Promise<Playback> | undefined;
export function play(pick: Pick): Playback {
  if (player || stopping)
    throw new Error("Audio is already playing. Stop it before starting another selection.");
  const proc = run(scriptArgs(pick), true);
  player = proc;
  update({ playing: true, phase: "playing", lastLine: "", error: null });
  let rest = "";
  const lines = (chunk: string) => {
    const parts = (rest + chunk).split(/\r?\n/);
    rest = (parts.pop() ?? "").slice(-4000);
    for (const text of parts)
      if (text.trim() && player === proc) {
        update({ lastLine: text });
        send({ type: "line", text });
      }
  };
  proc.stdout?.setEncoding("utf8").on("data", lines);
  proc.stderr?.setEncoding("utf8").on("data", lines);
  proc.on("error", (error) => {
    if (player === proc) update({ error: `${python}: ${error.message}`, phase: "failed" });
  });
  proc.on("close", (code) => {
    if (player !== proc) return;
    player = undefined;
    const error =
      snapshot().error ??
      (code && !stopping ? `Playback exited with ${code}. Try another voice.` : null);
    update({ playing: false, phase: error ? "failed" : "idle", error });
  });
  return snapshot();
}
export function stop(): Promise<Playback> {
  if (stopping) return stopping;
  if (!player) return Promise.resolve(snapshot());
  const proc = player;
  stopping = stopProcess(proc).finally(() => {
    stopping = undefined;
  });
  return stopping;
}
async function stopProcess(proc: ChildProcess): Promise<Playback> {
  update({ phase: "stopping" });
  try {
    await stopChild(proc);
    return snapshot();
  } catch (error) {
    update({ phase: "failed", error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}
