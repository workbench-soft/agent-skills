import { $, off, save, view } from "./state.js";
import { summary } from "./display.js";
import type { Voice } from "./types.js";
export function matches(voice: Voice): boolean {
  const query = $<HTMLInputElement>("voices-search").value.trim().toLowerCase();
  return !query || `${voice.name} ${voice.id}`.toLowerCase().includes(query);
}
export function renderVoices(): void {
  const groups = new Map<string, Voice[]>();
  for (const voice of view.voices.filter(matches)) {
    const list = groups.get(voice.heading) ?? [];
    list.push(voice);
    groups.set(voice.heading, list);
  }
  const fields = [...groups].map(([heading, voices]) => {
    const field = document.createElement("fieldset");
    const legend = document.createElement("legend");
    const label = document.createElement("label");
    const all = document.createElement("input");
    all.type = "checkbox";
    all.dataset.heading = heading;
    label.append(all, ` ${heading} (${voices.length})`);
    legend.append(label);
    field.append(legend);
    const boxes = voices.map((voice) => {
      const row = document.createElement("label");
      row.className = "voice-choice";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.dataset.id = voice.id;
      checkbox.checked = !off.has(voice.id);
      const id = document.createElement("small");
      id.textContent = voice.id;
      row.append(checkbox, ` ${voice.name}`, id);
      field.append(row);
      checkbox.onchange = () => {
        if (checkbox.checked) off.delete(voice.id);
        else off.add(voice.id);
        update();
        save();
        summary();
      };
      return checkbox;
    });
    const update = () => {
      const count = boxes.filter((box) => box.checked).length;
      all.checked = count === boxes.length;
      all.indeterminate = count > 0 && count < boxes.length;
    };
    all.onchange = () => {
      voices.forEach((voice, index) => {
        if (all.checked) off.delete(voice.id);
        else off.add(voice.id);
        boxes[index].checked = all.checked;
      });
      update();
      save();
      summary();
    };
    update();
    return field;
  });
  const empty = $("voices-empty");
  const message = fields.length
    ? ""
    : view.voices.length
      ? "No voice matches this search."
      : "No voices match these filters.";
  const list = $("voices-results");
  const focused = list.contains(document.activeElement) ? document.activeElement : null;
  list.replaceChildren(...fields);
  if (empty.textContent !== message) empty.textContent = message;
  if (focused instanceof HTMLInputElement) {
    const next = [...list.querySelectorAll<HTMLInputElement>("input")].find((box) =>
      focused.dataset.id !== undefined
        ? box.dataset.id === focused.dataset.id
        : box.dataset.heading === focused.dataset.heading,
    );
    (next ?? $("voices-search")).focus();
  }
  summary();
}
export function setAll(on: boolean): void {
  for (const voice of view.voices.filter(matches)) {
    if (on) off.delete(voice.id);
    else off.add(voice.id);
  }
  save();
  renderVoices();
}
export function openPanel(open: boolean): void {
  const panel = $("voices-panel");
  const restore = !open && panel.contains(document.activeElement);
  panel.hidden = !open;
  $("voices-button").setAttribute("aria-expanded", String(open));
  if (open) $("voices-search").focus();
  else if (restore) $("voices-button").focus();
}
