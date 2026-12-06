import { $, picked, view } from "./state.js";
import { isPlayback } from "./types.js";
export function summary(): void {
  const count = picked().length;
  $("voices-summary").textContent = view.loading
    ? "Loading…"
    : count === view.voices.length
      ? `All ${count} voices`
      : `${count} of ${view.voices.length} voices`;
  const play = $<HTMLButtonElement>("play");
  const stop = $<HTMLButtonElement>("stop");
  const focused = document.activeElement;
  play.disabled =
    view.busy || !view.known || !view.listReady || view.playback.playing || count === 0;
  stop.disabled = view.busy || (view.known && !view.playback.playing);
  const recheck = $("recheck");
  const hideRecheck = view.connected && view.known;
  if (
    (hideRecheck && focused === recheck) ||
    (focused === play && play.disabled) ||
    (focused === stop && stop.disabled)
  ) {
    (!play.disabled ? play : !stop.disabled ? stop : $("voices-button")).focus();
  }
  recheck.hidden = hideRecheck;
  $("status").textContent = !view.known
    ? "Playback status unknown. Check status, or reopen Voice test if it cannot reconnect."
    : view.busy
      ? "Please wait…"
      : view.playback.phase === "stopping"
        ? "Stopping…"
        : view.playback.playing
          ? "Playing…"
          : (view.playback.error ?? "Ready");
}
export function acceptState(value: unknown): void {
  if (!isPlayback(value)) throw new Error("The server returned an invalid playback status.");
  if (value.session === view.playback.session && value.revision < view.playback.revision) return;
  view.playback = value;
  view.known = true;
  if (value.lastLine) onLine(value.lastLine, false);
  else if (!value.playing) $("now").textContent = "Pick the voices and press Play.";
  summary();
}
export function note(text: string, kind = "note"): void {
  const li = document.createElement("li");
  li.className = kind;
  li.textContent = text;
  const log = $("log");
  const follow = log.scrollHeight - log.clientHeight - log.scrollTop <= 1;
  log.append(li);
  if (log.childElementCount > 200) log.firstElementChild?.remove();
  if (follow) log.scrollTop = log.scrollHeight;
}
export function onLine(text: string, append = true): void {
  const match = text.match(/^\s*(\d+)\s+(\S+Neural)(.*)$/);
  if (!match) {
    if (append) note(text.trim());
    return;
  }
  const voice = view.voices.find((item) => item.id === match[2]);
  $("now").textContent = `${match[1]}. ${voice?.name ?? match[2]}`;
  if (append) note(`${match[1].padStart(3)}  ${match[2]}${match[3]}`, "voice");
}
