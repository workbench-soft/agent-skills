# Frontend accessibility

## One-pager

- **Problem** the voice picker has no rendered accessibility check. Its server tests exercise request handling.
- **Web checks** audit the actual voice page in Chromium with the released Workspace matcher. Cover both system themes and the page's interactive states.
- **Coverage** discover frontend test directories in CI. Require an independent awaited `is accessible` test in each rendered suite.
- **Platform limit** the progress mod uses Claude Code's terminal and desktop renderer. Its drawn test tree does not prove visual contrast or operating-system accessibility.
- **Acceptance** publish the web checks after required tests pass. Keep the custom renderer outstanding until a real platform audit runs.

## What it does for the person

The voice picker retains readable controls and usable names as its filters or playback state change. Accessibility failures stop CI before the page reaches the shared skill installation.

## User flows

1. Open the real voice-test page in the light or dark system theme.
2. Wait for the native voice choices to finish loading.
3. Change filters and pitch. Open the voice choices and select voices.
4. Exercise populated, empty, loading completion, playback, stopped and error states.
5. Run the shared accessibility assertion after each relevant state settles.

## How it works: modules, files, data

- **Page** `skills/voice-test/ui/index.html` and `app.ts` remain the production interface. Tests stub voice and playback service responses without replacing its markup or styles.
- **Browser tests** dedicated suites under `a11y/` use the shared browser matcher. Each interaction has its own `describe`, with its setup in `beforeEach` and one asynchronous `is accessible` test.
- **Themes** `vitest.a11y.config.ts` runs each scenario in a `light` and a `dark` project.
- **Dependencies** commit the official `accessibility-checks-v0.2.11` archive and frozen lockfile after verifying its release digest and source inventory. Pin the scanner and browser tooling through pnpm and mise.
- **Discovery** check the complete `skills/voice-test/ui` test directory and the browser-test directory. Existing server, installer and hook logic tests stay outside the rendered-UI requirement.
- **CI** the repository's check workflow runs the directory gates and browser scans alongside its existing lint, skill, unit and installation checks.

The browser tests use the page's native controls and local styles. Unexpected external requests fail the fixture.

The matcher uses the shared package's opt-in pinned scanner source. All scanner rules stay enabled and incomplete contrast measurements fail.

The voice page keeps its expanded options in the document flow. Playback controls stay visible below the choices. Native labels name each checkbox. Group checkboxes show partial selection.

The key handler handles Escape without canceling other keys. The browser checks exercise Tab and the pitch arrow keys. Escape closes the options and returns focus to the opener. The visible search
label provides the search field's accessible name. Opening the options by
keyboard focuses that field. Playback events retain a real list within the named log.

No scanner rule is disabled. An unresolved contrast result fails the web audit. Fix the page or the fixture before accepting the result.

## Custom renderer

`mods/progress/tests/progress.test.tsx` mounts authored text through `claude-code/testing`. Preserve its existing behavior checks. Add an independent accessibility check only through a supported renderer audit that inspects the actual rendered interface.

Claude Code's official test documentation states that `drawn()` and `find()` validate an element tree without checking its painted layout. Those results cannot stand in for a desktop or terminal accessibility audit. Record the platform and runtime when that validation becomes available.

## Limits and acceptance

- Browser evidence covers the web voice picker. It does not cover Claude Code's terminal or desktop rendering.
- Readiness comes from loaded data and settled DOM, fonts and animations. Timeouts remain failures.
- Keep each interaction in the `beforeEach` of its own `describe`. The behavior tests and the audit read the same fresh state.
- Request a guarded merge without waiting for optional PR checks; verify lint, formatting, skill checks, tests, frozen installation and CI on main. Required GitHub protections remain enforced.
- The repository remains partly outstanding while a required renderer platform has no real audit result.

## Changes

### 2026-12-24 One interaction per suite (WBS-5)

- **Why** the checker in `accessibility-checks-v0.2.9` wants each interaction in the `beforeEach` of its own `describe`. The older suites clicked and typed inside tests, so `check` failed on main.
- **Changes** `a11y/browser.ts` gives each test a blank page and its own services. `a11y/voice-steps.ts` holds the shared steps. Each state the long scenario audited is a suite of its own.
- **Errors** a page error or an unexpected request now fails the behavior tests too, since the shared `afterEach` checks for them.
- **Acceptance** `wbs-a11y check browser a11y` and the browser run pass in both themes with the checker version unchanged.

### 2026-12-04 Retain mutable exports and bound discovery

- **Why** the earlier shared classifier could miss rendered effects introduced by reassigned or forwarded exports and alias writes, and conservatively misread local server-data rebinding. Shared 0.1.7 retains those effects while distinguishing local replacements and bounding repeated alias traversal.
- **Changes** adopt the verified `accessibility-checks-v0.1.7` archive with its complete source manifest and frozen dependency lock. Preserve both complete frontend directory roots and all independent audits.
- **Acceptance** rerun discovery, normal repository checks and the complete real Voice matrix on the released bytes. Keep Claude Code renderer acceptance explicitly outstanding.

### 2026-12-04 Add rendered frontend accessibility checks

- **Why** continue the organization-wide rollout with an authored-interface baseline.
- **Changes** add browser fixtures, directory gates and pinned development tooling. Fix any real page violations the scans find.
- **Steps** commit this spec first, install the verified shared release, implement and validate the checks, then merge through a green PR.
- **Docs** update `docs/features.md` and `CHANGELOG.md` with the delivered checks and platform limits.

## Sources

- [Workspace rollout requirements](https://github.com/workbench-soft/workspace/blob/d4876b25427a8c7a7cf84105bd8d3f94108857a9/specs/frontend-accessibility.md).
- [Claude Code mod test boundaries](https://code.claude.com/docs/en/plugins/mods/test#test-a-drawing).

### 2026-12-05 Picker recovery

Filters retain their DOM buttons and focus. Native checkboxes remove the CDN dependency.
Playback sends an authoritative snapshot on each event connection. Browser checks
cover a lost connection spanning completion and Stop without a separate done event.
The icon refinement field keeps its visible label and help while a note is typed.

### Playback process cleanup

Playback starts in its own POSIX process group. Stop terminates that group,
including an ffplay or afplay descendant; Windows uses `taskkill /T /F`.
Confirmation and termination share a five-second deadline, and expired
attempts remove their close/error listeners. A real regression uses a
harmless Python descendant that writes a heartbeat and ignores SIGTERM.
It verifies the child stops without playing audio or touching user files.

### Playback backend test scope

The process-control and process-tree suites live with the Node-only playback backend in `skills/voice-test/backend/`. Both run in `mise run test`, with strict TypeScript checks. They do not render a page. All rendered browser checks remain in `a11y/`; the DOM inventory continues to scan the UI directory.

### 2026-12-06 Voice search label

The search field uses its visible label as its accessible name. The placeholder
remains a hint. Each theme has an independent browser audit and a keyboard
opening test that checks the name and focus.

### 2026-12-06 Voice refresh focus

When voice results are rebuilt, a focused voice or group checkbox retains its
focus if its identity is still present. If it disappears, focus moves to the
search field. Focus outside the results is never moved by a refresh.
Browser regressions exercise delayed list responses and both system themes.

### Voice loading retry focus

Before hiding the retry button, move its keyboard focus to the stable voice
picker button if the retry button owns focus. Loading success or another error
must not send focus to the document body or steal focus from other controls.
Exercise successful and repeated failed retries in both themes.

### 2026-12-07 Playback reconnect focus

When playback reconnects and hides Check playback status, move focus only if
that button owns it. Prefer the enabled Play or Stop control, falling back to
the stable voice picker if neither is available. Leave focus elsewhere alone.
Browser regressions cover idle and playing reconnection and unchanged focus
in both system themes.

### 2026-12-07 Playback control focus

When playback state disables the focused Play or Stop button, move focus to
an enabled playback control or the stable voice picker if neither is enabled.
Do not move focus from any other control. Browser regressions exercise starting,
stopping and natural completion in both themes, including unrelated focus.

### 2026-12-07 Pitch slider name and value

Keep the pitch slider's accessible name stable as Pitch. Expose its current
signed value with the Hz unit through `aria-valuetext`, rather than adding the
changing value to the accessible name. Keep the displayed value and native
range behavior unchanged. Independent keyboard tests cover positive and
negative pitch changes in both themes.

### 2026-12-07 Playback log scrolling

Incoming playback events scroll only the log, never the document. Follow new
entries while the reader is at the end; leave earlier entries in view when the
reader has scrolled away. Browser regressions cover both themes at a narrow
viewport and retain keyboard focus. The scrollable list is a keyboard tab stop
with a visible focus indicator. Rows have explicit theme backgrounds; the
full browser audit continues to reject unresolved contrast. History tests
navigate to earlier entries with the native Home key.

### 2026-12-08 Headless browser preparation

The browser audit launches Chromium without a headed window or channel.
Install only the pinned Playwright headless shell rather than downloading the
unused full Chromium distribution. An explicit browser executable still
skips installation, and installer errors still fail the check. All existing
rendered suites, assertions, themes and discovery gates remain in place.
Verify the installer arguments and error propagation with a fake CLI, then
verify the full browser audit on main with the real browser.

### 2026-12-08 Bound parallel browser checks

The 14 browser suites each start their own loopback page server and browser.
Each test gets an independent context and service fixture on an ephemeral port.
Run two files at a time in CI and retain serial local execution. Keep every
suite, assertion, timeout, discovery check and release gate. Compare the
Windows browser test duration and full check duration with the previous run.
If parallel execution exposes a failure, diagnose the cause before publication.

### 2026-12-08 Balance the two full voice audits

Windows CI ran the two full theme audits in one 27.425-second file. The
other worker finished its last suite 25 seconds before the run ended. Keep
the light and dark audits in separate files so the existing two CI workers
can schedule them independently. Preserve both test bodies, fixtures,
directory discovery, scanner rules, serial local runs and release gates.
Compare the next Windows run against the 71.46-second browser baseline.
