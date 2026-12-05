"""Local styles and interaction for the icon picker."""

STYLE = """<style>
.ip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; padding: 1rem 0 0; }
.ip-card { background: var(--surface-2); border: 0.5px solid var(--border); border-radius: 12px; padding: 12px; cursor: pointer; text-align: left; font: inherit; color: inherit; }
.ip-card:hover { border-color: var(--border-strong); }
.ip-card[aria-pressed="true"] { border: 2px solid var(--border-accent); padding: 10.5px; }
.ip-chips { display: flex; gap: 6px; margin: 8px 0; }
.ip-chip { display: flex; align-items: center; gap: 6px; padding: 4px 6px; border-radius: var(--radius); }
.ip-name { font-size: 14px; font-weight: 500; margin: 0; }
.ip-idea { font-size: 13px; color: var(--text-secondary); margin: 2px 0 0; line-height: 1.4; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>"""

SCRIPT = """<script>
const cards = [...document.querySelectorAll(".ip-card")];
const note = document.getElementById("ip-note");
const error = document.getElementById("ip-error");
let picked = null;
let pending = false;
for (const card of cards) {
  card.addEventListener("click", () => {
    picked = card;
    cards.forEach((c) => c.setAttribute("aria-pressed", String(c === card)));
    error.textContent = "";
  });
}
note.addEventListener("input", () => { error.textContent = ""; });
async function send(kind) {
  if (pending) return;
  const comment = note.value.trim();
  const label = picked ? `icon ${picked.dataset.num} (${picked.dataset.style})` : "";
  error.textContent = "";
  if (kind !== "new" && !picked) { error.textContent = "Pick an icon first"; cards[0]?.focus(); return; }
  if (kind === "redo" && !comment) { error.textContent = "Write what to change first"; note.focus(); return; }
  const prompt = kind === "use" ? `Use ${label}` : kind === "redo" ? `Redo ${label}: ${comment}` : comment ? `Draw 10 new styles: ${comment}` : "Draw 10 new styles";
  const buttons = [...document.querySelectorAll(".ip-card,#ip-use,#ip-redo,#ip-new")];
  buttons.forEach(button => { button.disabled = true; });
  note.readOnly = true;
  pending = true;
  try {
    if (typeof sendPrompt !== "function") throw new Error("Open this picker in the chat to send your choice.");
    await sendPrompt(prompt);
  } catch (reason) {
    error.textContent = `Could not send the choice. ${reason instanceof Error ? reason.message : String(reason)} Your note is kept. Try again.`;
  } finally {
    buttons.forEach(button => { button.disabled = false; });
    note.readOnly = false;
    pending = false;
  }
}
document.getElementById("ip-use").addEventListener("click", () => send("use"));
document.getElementById("ip-redo").addEventListener("click", () => send("redo"));
document.getElementById("ip-new").addEventListener("click", () => send("new"));
</script>"""
