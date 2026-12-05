import { $ } from "./state.js";
import { filters } from "./filters.js";
import { refresh } from "./voices.js";
import { openPanel, renderVoices, setAll } from "./voice-list.js";
import { play, stop, recheck } from "./playback.js";
import { listen } from "./events.js";
$("voices-button").onclick = (event) => {
  event.stopPropagation();
  openPanel(Boolean($("voices-panel").hidden));
};
$("voices-panel").onclick = (event) => event.stopPropagation();
document.addEventListener("click", () => openPanel(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") openPanel(false);
});
$("voices-search").oninput = renderVoices;
$("voices-all").onclick = () => setAll(true);
$("voices-none").onclick = () => setAll(false);
$("retry-list").onclick = () => void refresh();
$("play").onclick = () => void play();
$("stop").onclick = () => void stop();
$("recheck").onclick = () => void recheck();
filters(refresh);
listen();
void refresh();
