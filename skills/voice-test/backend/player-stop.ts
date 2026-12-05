import type { ChildProcess } from "node:child_process";
import { once } from "node:events";
import { terminateTree } from "./player-termination.ts";

/** Confirmation and termination share one deadline; retry listeners never outlive it. */
export async function stopChild(
  proc: ChildProcess,
  milliseconds = 5000,
  terminate: typeof terminateTree = terminateTree,
): Promise<void> {
  const controller = new AbortController();
  const ended = once(proc, "close", { signal: controller.signal });
  const timeout = setTimeout(
    () => controller.abort(new Error("Stop is not confirmed. Check playback status.")),
    milliseconds,
  );
  try {
    await Promise.all([ended, terminate(proc, controller.signal)]);
  } catch (error) {
    if (controller.signal.aborted) throw controller.signal.reason;
    throw error;
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}
