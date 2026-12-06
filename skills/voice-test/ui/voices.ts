import { $, settings, view } from "./state.js";
import { api, errorText } from "./http.js";
import { note, summary } from "./display.js";
import { renderVoices } from "./voice-list.js";
import { isVoices } from "./types.js";
let listing = 0;
export async function refresh(): Promise<void> {
  const ticket = ++listing;
  view.loading = true;
  view.listReady = false;
  summary();
  $("list-error").textContent = "";
  const retry = $("retry-list");
  if (document.activeElement === retry) $("voices-button").focus();
  retry.hidden = true;
  $("voices-list").setAttribute("aria-busy", "true");
  try {
    const list = await api<unknown>("/api/voices", {
      line: settings.line,
      groups: settings.groups,
      lang: settings.lang,
    });
    if (ticket !== listing) return;
    if (!isVoices(list)) throw new Error("The server returned an invalid voice list.");
    view.voices = list;
    view.listReady = true;
  } catch (error) {
    if (ticket !== listing) return;
    const text = `Could not list the voices: ${errorText(error)}. Retry loading voices.`;
    $("list-error").textContent = text;
    $("retry-list").hidden = false;
    note(text);
  } finally {
    if (ticket === listing) {
      view.loading = false;
      $("voices-list").removeAttribute("aria-busy");
      renderVoices();
    }
  }
}
