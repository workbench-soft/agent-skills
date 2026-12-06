import { $, picked, settings, view } from "./state.js";
import { api, errorText } from "./http.js";
import { acceptState, note, summary } from "./display.js";
import { openPanel } from "./voice-list.js";
async function request(path: string, body?: object): Promise<void> {
  if (view.busy) return;
  view.busy = true;
  summary();
  try {
    acceptState(await api<unknown>(path, body));
  } catch (error) {
    view.known = false;
    note(
      `Could not ${path.endsWith("play") ? "play" : path.endsWith("stop") ? "stop" : "check playback"}: ${errorText(error)}`,
    );
    // Read the current process state before a person retries a request with an unknown result.
    try {
      acceptState(await api<unknown>("/api/state"));
    } catch {
      /* Keep the unknown state. */
    }
  } finally {
    view.busy = false;
    summary();
  }
}
export async function play(): Promise<void> {
  const chosen = picked();
  if (view.busy || !view.known || !view.listReady || view.playback.playing || !chosen.length)
    return;
  $("log").replaceChildren();
  openPanel(false);
  await request("/api/play", {
    line: settings.line,
    groups: settings.groups,
    lang: settings.lang,
    ids: chosen.map((voice) => voice.id),
    pitch: settings.pitch,
  });
}
export async function stop(): Promise<void> {
  await request("/api/stop", {});
  if (view.known && !view.playback.playing) note("Stopped.");
}
export const recheck = () => request("/api/state");
