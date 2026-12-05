import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Pick, Voice } from "../ui/types.ts";
import { isVoices } from "../ui/types.ts";
export const win = process.platform === "win32";
export const python = win ? "python" : "python3";
const script = fileURLToPath(new URL("../scripts/voice_test.py", import.meta.url));
export function scriptArgs(pick: Pick): string[] {
  const args = [script, "--group", pick.groups.join(",")];
  if (pick.line) args.push("--line", pick.line);
  if (pick.pitch) args.push(`--pitch=${Math.trunc(pick.pitch)}`);
  if (pick.ids) args.push("--voice", pick.ids.join(","));
  else if (pick.lang === "all") args.push("--all");
  else args.push("--lang", pick.lang);
  return args;
}
export function run(args: string[], playback = false): ChildProcess {
  return spawn(python, args, {
    windowsHide: true,
    detached: playback && !win,
    env: { ...process.env, PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8" },
  });
}
export function voices(pick: Pick): Promise<Voice[]> {
  return new Promise((resolve, reject) => {
    const proc = run([...scriptArgs(pick), "--list"]);
    let out = "",
      error = "";
    const timeout = setTimeout(() => {
      proc.kill();
      reject(new Error("Voice listing timed out. Try again."));
    }, 12_000);
    proc.stdout?.setEncoding("utf8").on("data", (chunk: string) => {
      out += chunk;
      if (out.length > 2_000_000) {
        proc.kill();
        reject(new Error("Voice listing was too large."));
      }
    });
    proc.stderr?.setEncoding("utf8").on("data", (chunk: string) => {
      error = (error + chunk).slice(-4000);
    });
    proc.on("error", (reason) => {
      clearTimeout(timeout);
      reject(new Error(`${python}: ${reason.message}`));
    });
    proc.on("close", (code) => {
      clearTimeout(timeout);
      if (code !== 0)
        return reject(new Error(error.trim() || `Voice listing exited with ${code}.`));
      try {
        const data: unknown = JSON.parse(out);
        if (!isVoices(data)) throw new Error("Voice listing returned invalid data.");
        resolve(data);
      } catch (reason) {
        reject(reason);
      }
    });
  });
}
