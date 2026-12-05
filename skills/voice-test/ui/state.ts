import type { Playback, Settings, Voice } from "./types.js";
export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const KEY = "voice-test";
const fallback: Settings = {
  line: "chunks",
  groups: ["female", "male", "child"],
  lang: "en,ru",
  off: [],
  pitch: 0,
};
function load(): Settings {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object") return { ...fallback };
    const value = parsed as Record<string, unknown>;
    return {
      line:
        typeof value.line === "string" && ["", "en", "ru", "mix", "chunks"].includes(value.line)
          ? value.line
          : fallback.line,
      groups:
        Array.isArray(value.groups) &&
        value.groups.length &&
        value.groups.every(
          (item: unknown): item is string =>
            typeof item === "string" && ["female", "male", "child"].includes(item),
        )
          ? value.groups
          : [...fallback.groups],
      lang:
        typeof value.lang === "string" && ["en,ru", "en", "ru", "all"].includes(value.lang)
          ? value.lang
          : fallback.lang,
      off: Array.isArray(value.off)
        ? value.off.filter((item: unknown) => typeof item === "string")
        : [],
      pitch:
        typeof value.pitch === "number" &&
        Number.isInteger(value.pitch) &&
        Math.abs(value.pitch) <= 50
          ? value.pitch
          : 0,
    };
  } catch {
    return { ...fallback };
  }
}
export const settings = load();
export const off = new Set(settings.off);
export const view = {
  voices: [] as Voice[],
  listReady: false,
  loading: true,
  busy: false,
  known: false,
  connected: false,
  playback: {
    session: "",
    revision: -1,
    playing: false,
    phase: "idle",
    lastLine: "",
    error: null,
  } as Playback,
};
export const picked = () => view.voices.filter((voice) => !off.has(voice.id));
export function save(): void {
  settings.off = [...off];
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* A blocked store loses only the next visit's choices. */
  }
}
