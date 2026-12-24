// Copies the design files the voice page loads into its skill folder, so a skill
// copied on its own still works: node scripts/voice-design.ts [--check]
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const names = ["tokens.css", "web-button.css"];
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

for (const name of names) {
  const source = at(`design/vendor/wbs/${name}`);
  const copy = at(`skills/voice-test/ui/vendor/${name}`);
  if (existsSync(copy) && readFileSync(copy).equals(readFileSync(source))) continue;
  if (process.argv.includes("--check")) {
    console.error(`${copy} differs from the design snapshot. Run node scripts/voice-design.ts`);
    process.exitCode = 1;
    continue;
  }
  mkdirSync(dirname(copy), { recursive: true });
  copyFileSync(source, copy);
}
