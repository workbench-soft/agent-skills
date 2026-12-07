# Turn voice transcript reads

Older hosts give the completion hook a transcript path. The hook only uses
the final 65,536 UTF-16 code units and the last assistant marker in them,
but currently reads and decodes the whole transcript to find that suffix.

Read at most 196,611 bytes from the end of the file. UTF-8 needs at most
three bytes per UTF-16 code unit; the extra three bytes keep any incomplete
leading sequence outside the selected suffix. Preserve the same final text
and marker choice for ASCII, Cyrillic, CJK, emoji and malformed UTF-8.

Check the actual helper against the previous whole-file result, including
missing files and custom Kimi markers. Compare three alternating runs on a
large local transcript. This changes the detached hook's work, not speech
network latency or the agent's answer time.

These numbers apply only to outcome-tail extraction: on a 32 MiB warm fixture,
three alternating runs took a median 40.65 ms (32.48–82.09) before and
3.35 ms (0.29–3.67) after. The extraction reads at most 196,611 bytes.

Non-regular files are ignored; cleanup errors cannot prevent the completion cue.

## Task title lookup on macOS

Search complete JSONL records backwards in 64 KiB blocks, stopping at the
latest valid string `customTitle`. Keep earlier titles reachable even when
far from the end. Preserve empty titles, malformed records, UTF-8, CRLF,
missing final newlines and records larger than a block. Do not read the
whole file or decode unrelated records at once; temporary storage scales
with the longest record encountered, not the transcript length. Keep the
existing title cleaning and session-title fallback. Windows is unchanged.

Compare the old whole-file lookup with the new helper on recent, old and
missing titles in the same synthetic transcript; test boundary and invalid
record cases. The measurement covers lookup only, not speech or agent latency.

On Linux with Node 22.16, using the same 32 MiB JSONL fixture and seven
alternating measurements after two warmups, the median lookup times were:

| Title location | Previous | Reverse |
| -------------- | -------- | ------- |
| Recent         | 48.80 ms | 0.18 ms |
| At the start   | 49.67 ms | 12.60 ms |
| Missing        | 50.14 ms | 11.88 ms |

These are synthetic lookup timings, not end-to-end macOS measurements.
