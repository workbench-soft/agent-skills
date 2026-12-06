#!/usr/bin/env node
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export type SkillMetadata = { name: string; description: string; path: string };

function scalar(value: string): string {
  if (/^'(?:[^']|'')*'$/.test(value)) return value.slice(1, -1).replaceAll("''", "'");
  if (value.startsWith('"')) {
    const decoded: unknown = JSON.parse(value);
    if (typeof decoded === "string") return decoded;
  }
  if (/^[a-zA-Z0-9]/.test(value) && !/:[ \t]|[ \t]#/.test(value)) return value;
  throw new Error("Use a single-line YAML string for catalog metadata");
}

export function parseSkillMetadata(text: string, path: string): SkillMetadata {
  const front = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)?.[1];
  if (!front) throw new Error(`${path}: missing frontmatter`);
  const field = (key: string): string => {
    const lines = [...front.matchAll(new RegExp(`^${key}: (.+)$`, "gm"))];
    if (lines.length !== 1) throw new Error(`${path}: needs one ${key}`);
    return scalar(lines[0][1].trim());
  };
  const name = field("name");
  const description = field("description");
  if (
    name.length > 64 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ||
    name !== basename(dirname(path))
  ) {
    throw new Error(`${path}: name differs from its folder`);
  }
  if (!description || description.length > 480) throw new Error(`${path}: invalid description`);
  return { name, description, path: path.replaceAll("\\", "/") };
}

export function renderCatalog(root: string): string {
  const scan = (scope: string) =>
    globSync(`${scope}/*/SKILL.md`, { cwd: root })
      .map((path) => parseSkillMetadata(readFileSync(join(root, path), "utf8"), path))
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return `${JSON.stringify({ version: 1, shared: scan("skills"), repository: scan(".agents/skills") }, null, 2)}\n`;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const target = join(root, "skills/index.json");
  const expected = renderCatalog(root);
  if (process.argv.includes("--check")) {
    if (readFileSync(target, "utf8") !== expected) {
      throw new Error("skills/index.json is stale; run mise run skill-catalog");
    }
  } else writeFileSync(target, expected);
}
