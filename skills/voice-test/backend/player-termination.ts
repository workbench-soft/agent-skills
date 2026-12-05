import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { win } from "./player-process.ts";

/** Playback owns a separate POSIX process group; Windows terminates its descendant tree. */
export async function terminateTree(proc: ChildProcess, signal: AbortSignal): Promise<void> {
  if (!proc.pid) throw new Error("The player has not started. Check playback status.");
  if (win) {
    const killer = spawn("taskkill", ["/T", "/F", "/PID", String(proc.pid)], {
      windowsHide: true,
      stdio: "ignore",
      signal,
    });
    const [code] = await once(killer, "close", { signal });
    if (code !== 0 && proc.exitCode === null && proc.signalCode === null)
      throw new Error(`Could not stop the player tree (taskkill ${code}). Check playback status.`);
    return;
  }
  try {
    process.kill(-proc.pid, "SIGKILL");
  } catch (error) {
    if (
      !(
        error instanceof Error &&
        "code" in error &&
        error.code === "ESRCH" &&
        (proc.exitCode !== null || proc.signalCode !== null)
      )
    )
      throw error;
  }
}
