import * as fs from "node:fs";

const characters = 65536;
// A UTF-16 code unit needs at most three UTF-8 bytes. Leave a complete
// character beyond the cut so a partial leading byte cannot reach the suffix.
const bytes = 3 * characters + 3;

export function tail(path: unknown, from = '"type":"assistant"'): string {
  if (typeof path !== "string") return "";
  let file: number | undefined;
  try {
    // Opening a FIFO in blocking mode waits for a writer before fstat can reject it.
    const { O_RDONLY, O_NONBLOCK } = fs.constants;
    const flags = process.platform === "win32" ? "r" : O_RDONLY | O_NONBLOCK;
    file = fs.openSync(path, flags);
    const stat = fs.fstatSync(file);
    if (!stat.isFile()) return "";
    const size = stat.size;
    const buffer = Buffer.allocUnsafe(Math.min(size, bytes));
    const start = Math.max(0, size - bytes);
    let used = 0;
    while (used < buffer.length) {
      const read = fs.readSync(file, buffer, used, buffer.length - used, start + used);
      if (!read) break;
      used += read;
    }
    const text = buffer.toString("utf8", 0, used).slice(-characters);
    const index = text.lastIndexOf(from);
    return index >= 0 ? text.slice(index) : text;
  } catch {
    return "";
  } finally {
    if (file !== undefined) {
      try {
        fs.closeSync(file);
      } catch {
        // A close failure must not prevent the completion cue.
      }
    }
  }
}
