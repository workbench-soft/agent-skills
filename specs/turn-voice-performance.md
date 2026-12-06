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

The separate `taskTitle()` lookup still reads the full transcript. These
numbers apply only to outcome-tail extraction: on a 32 MiB warm fixture,
three alternating runs took a median 40.65 ms (32.48–82.09) before and
3.35 ms (0.29–3.67) after. The extraction reads at most 196,611 bytes.

Non-regular files are ignored; cleanup errors cannot prevent the completion cue.
