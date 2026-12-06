export const voices = [
  { number: 1, id: "en-US-AvaNeural", name: "Ava", group: "female", heading: "Women" },
  { number: 2, id: "ru-RU-SvetlanaNeural", name: "Svetlana", group: "female", heading: "Women" },
  { number: 3, id: "en-US-AndrewNeural", name: "Andrew", group: "male", heading: "Men" },
  { number: 4, id: "ru-RU-DmitryNeural", name: "Dmitry", group: "male", heading: "Men" },
  { number: 5, id: "en-US-AnaNeural", name: "Ana", group: "child", heading: "Children" },
];

export function filteredVoices(list: typeof voices, body: Record<string, unknown>) {
  const groups = body.groups as string[];
  const languages = String(body.lang).split(",");
  return list.filter(
    (voice) =>
      groups.includes(voice.group) &&
      (languages.includes("all") || languages.some((code) => voice.id.startsWith(code))),
  );
}
