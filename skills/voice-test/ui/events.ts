import { view } from "./state.js";
import { acceptState, note, onLine, summary } from "./display.js";
export function listen(): void {
  const events = new EventSource("/api/events");
  events.onmessage = (message) => {
    try {
      const event = JSON.parse(message.data) as { type?: unknown; text?: unknown; state?: unknown };
      if (event.type === "state") {
        view.connected = true;
        acceptState(event.state);
      } else if (event.type === "line" && typeof event.text === "string") onLine(event.text);
    } catch {
      view.known = false;
      summary();
      note("Playback updates could not be read. Check playback status.");
    }
  };
  events.onerror = () => {
    view.connected = false;
    view.known = false;
    summary();
  };
  window.addEventListener("pagehide", () => events.close());
}
