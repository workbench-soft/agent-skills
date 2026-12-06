import { $, save, settings } from "./state.js";
const LINES: [string, string][] = [
  ["All 4", ""],
  ["English", "en"],
  ["Russian", "ru"],
  ["Mixed", "mix"],
  ["Chunks", "chunks"],
];
const GROUPS: [string, string][] = [
  ["Women", "female"],
  ["Men", "male"],
  ["Children", "child"],
];
function toggles(
  root: HTMLElement,
  items: [string, string][],
  pressed: (value: string) => boolean,
  click: (value: string) => void,
  unavailable?: (value: string) => boolean,
) {
  items.forEach(([text, value], index) => {
    let button = root.children[index] as HTMLButtonElement | undefined;
    if (!button) {
      button = document.createElement("button");
      root.append(button);
    }
    button.textContent = text;
    button.setAttribute("aria-pressed", String(pressed(value)));
    if (unavailable?.(value)) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
    button.onclick = () => click(value);
  });
}
export function filters(refresh: () => Promise<void>): void {
  const draw = () => {
    toggles(
      $("line"),
      LINES,
      (value) => settings.line === value,
      (value) => {
        settings.line = value;
        update();
      },
    );
    toggles(
      $("groups"),
      GROUPS,
      (value) => settings.groups.includes(value),
      (value) => {
        const has = settings.groups.includes(value);
        if (has && settings.groups.length === 1) return;
        settings.groups = has
          ? settings.groups.filter((group) => group !== value)
          : [...settings.groups, value];
        update();
      },
      (value) => settings.groups.length === 1 && settings.groups.includes(value),
    );
  };
  const update = () => {
    draw();
    save();
    void refresh();
  };
  draw();
  const language = $<HTMLSelectElement>("lang");
  language.value = settings.lang;
  language.onchange = () => {
    settings.lang = language.value;
    update();
  };
  const pitch = $<HTMLInputElement>("pitch");
  const showPitch = () => {
    const value = `${settings.pitch > 0 ? "+" : ""}${settings.pitch} Hz`;
    $("pitch-value").textContent = value;
    pitch.setAttribute("aria-valuetext", value);
  };
  pitch.value = String(settings.pitch);
  pitch.oninput = () => {
    settings.pitch = Number(pitch.value);
    showPitch();
    save();
  };
  showPitch();
}
