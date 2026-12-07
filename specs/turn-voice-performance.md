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
missing final newlines and records larger than a block. Do not load the
whole file into memory or decode unrelated records at once; temporary storage scales
with the longest record encountered, not the transcript length. Keep the
existing title cleaning and session-title fallback. Windows is unchanged.

Compare the old whole-file lookup with the new helper on recent, old and
missing titles in the same synthetic transcript; test boundary and invalid
record cases. The measurement covers lookup only, not speech or agent latency.

On Linux with Node 22.16, using the same 32 MiB JSONL fixture and seven
alternating measurements after two warmups, the median lookup times were:

Recent title: 48.80 ms before, 0.18 ms after. A title at the start:
49.67 ms before, 12.60 ms after. Missing title: 50.14 ms before,
11.88 ms after.

These are synthetic lookup timings, not end-to-end macOS measurements.

## Repeated missing clips on macOS

A phrase can use the same uncached clip more than once. Fetch each distinct
cache path at most once per batch so repeated runs do not make competing
writes to the same temporary file or repeat speech synthesis requests.
Preserve the order of first occurrence and the original playback sequence,
including repeated clips. Keep the existing CLI fallback for missing files.

Verify the actual batch payload and fallback with an offline fake process.
Compare the number of jobs on the same repeated and distinct clip sequences;
do not infer real network latency from a simulated service.

On Linux with Node 22.16, the offline regression captured six batch jobs
before the change and three after it for six clips with three distinct
cache paths. The CLI fallback ran once, and the six playback positions
were unchanged. No real speech service was called or timed.

## Non-regular transcript paths

Open transcript files without waiting for a writer on POSIX. Both outcome
and title lookup ignore FIFOs, including paths that refer to them through
symlinks. Keep the regular-file check on the opened descriptor. Windows
keeps its existing open flags. A regression test uses a FIFO with no writer
and bounds the child process time so a failure cannot hang the test suite.

## Transcript cleanup acceptance

Inject a close failure after releasing the real file descriptor. Both
readers retain their extracted result and attempt cleanup exactly once.
The test restores the original filesystem method before removing its fixture.
Removing either cleanup guard makes the corresponding regression test fail.
