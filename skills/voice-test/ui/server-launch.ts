import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { win } from "../backend/player-process.ts";
export function detach(): void {
  if (process.env.VOICE_TEST_SERVER) return;
  spawn(
    process.execPath,
    [fileURLToPath(new URL("server.ts", import.meta.url)), ...process.argv.slice(2)],
    {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
      env: { ...process.env, VOICE_TEST_SERVER: "1" },
    },
  ).unref();
  process.exit(0);
}
export function open(url: string): void {
  if (process.argv.includes("--no-open")) return console.log(url);
  if (win)
    spawn(
      "cmd.exe",
      ["/d", "/s", "/c", `start "" msedge --app=${url} --window-size=820,900 || start "" ${url}`],
      {
        windowsHide: true,
        windowsVerbatimArguments: true,
      },
    );
  else spawn(process.platform === "darwin" ? "open" : "xdg-open", [url], { stdio: "ignore" });
}
