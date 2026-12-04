import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export async function startPageServer() {
  const child = spawn(
    process.execPath,
    [fileURLToPath(new URL("../skills/voice-test/ui/server.ts", import.meta.url)), "--no-open"],
    { env: { ...process.env, VOICE_TEST_SERVER: "1" }, stdio: ["ignore", "pipe", "pipe"] },
  );
  let diagnostics = "";
  let startupTimeout: NodeJS.Timeout | undefined;
  child.stderr.on("data", (chunk) => (diagnostics += chunk));
  try {
    const origin = await new Promise<string>((resolve, reject) => {
      startupTimeout = setTimeout(() => reject(new Error("Voice page did not start")), 20_000);
      let output = "";
      child.on("error", reject);
      child.on("exit", (code) => reject(new Error(`Voice server exited ${code}: ${diagnostics}`)));
      child.stdout.on("data", (chunk) => {
        output += chunk;
        const address = output.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
        if (address) {
          resolve(address);
        }
      });
    });
    return { origin, close: () => child.kill() };
  } catch (error) {
    child.kill();
    throw error;
  } finally {
    clearTimeout(startupTimeout);
  }
}
