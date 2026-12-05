# Picker recovery

## 2026-12-05

- **Voice filters** activation keeps the same button focused. The page updates pressed state in place.
- **Local controls** native labelled checkboxes replace the CDN tree. Selection loads without third-party scripts.
- **Playback state** the server sends current playback state on every event connection. Recheck reads the same state.
- **Failed connection** the page preserves filters and reports unknown playback. Stop confirms the process has ended before enabling Play.
- **Icon notes** a visible label names the refinement field. Submission failures retain the note and selected draft.

## Checks

The browser suite uses the real page with synthetic service responses. It covers
keyboard filter activation and a disconnect that spans playback completion.
The server tests check initial event state and confirmed Stop through HTTP.
The icon generator tests check the associated label and persistent help text.
