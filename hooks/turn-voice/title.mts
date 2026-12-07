import * as fs from "node:fs";

const blockSize = 65536;
const marker = Buffer.from('"customTitle"');

function readTitle(line: Buffer): string | undefined {
  if (!line.includes(marker)) return undefined;
  try {
    const record: unknown = JSON.parse(line.toString("utf8"));
    if (record && typeof record === "object" && "customTitle" in record) {
      if (typeof record.customTitle === "string") return record.customTitle;
    }
  } catch {}
  return undefined;
}

// Search complete JSONL records from the end, including records that span blocks.
export function transcriptTitle(path: string): string | undefined {
  let file: number | undefined;
  try {
    // Opening a FIFO in blocking mode waits for a writer before fstat can reject it.
    const { O_RDONLY, O_NONBLOCK } = fs.constants;
    const flags = process.platform === "win32" ? "r" : O_RDONLY | O_NONBLOCK;
    file = fs.openSync(path, flags);
    const stat = fs.fstatSync(file);
    if (!stat.isFile()) return undefined;
    let position = stat.size;
    const parts: Buffer[] = [];
    while (position > 0) {
      const length = Math.min(position, blockSize);
      position -= length;
      const block = Buffer.allocUnsafe(length);
      let used = 0;
      while (used < length) {
        const read = fs.readSync(file, block, used, length - used, position + used);
        if (!read) return undefined;
        used += read;
      }
      let end = length;
      while (end > 0) {
        const newline = block.lastIndexOf(10, end - 1);
        const part = block.subarray(newline + 1, end);
        if (newline < 0 && position > 0) {
          parts.push(part);
          break;
        }
        let line = part;
        if (parts.length) {
          parts.push(part);
          line = Buffer.concat(parts.reverse());
          parts.length = 0;
        }
        const title = readTitle(line);
        if (title !== undefined) return title;
        end = newline;
      }
    }
  } catch {
    return undefined;
  } finally {
    if (file !== undefined) {
      try {
        fs.closeSync(file);
      } catch {}
    }
  }
  return undefined;
}
