export type Voice = { number: number; id: string; name: string; group: string; heading: string };
export type Pick = { line: string; groups: string[]; lang: string; ids?: string[]; pitch?: number };
export type Settings = Pick & { off: string[]; pitch: number };
export type Playback = {
  session: string;
  revision: number;
  playing: boolean;
  phase: "idle" | "playing" | "stopping" | "failed";
  lastLine: string;
  error: string | null;
};
export function isPlayback(value: unknown): value is Playback {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.session === "string" &&
    typeof item.revision === "number" &&
    Number.isSafeInteger(item.revision) &&
    typeof item.playing === "boolean" &&
    ["idle", "playing", "stopping", "failed"].includes(String(item.phase)) &&
    typeof item.lastLine === "string" &&
    (item.error === null || typeof item.error === "string")
  );
}
export function isVoices(value: unknown): value is Voice[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => {
      if (!item || typeof item !== "object") return false;
      const voice = item as Record<string, unknown>;
      return (
        typeof voice.number === "number" &&
        [voice.id, voice.name, voice.group, voice.heading].every(
          (field) => typeof field === "string",
        )
      );
    })
  );
}
