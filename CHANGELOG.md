# Changelog

## Unreleased

- **Font release** guides agents from original lettering to a tested download and a public store listing.

- **App updates** keep download progress and cancel visible on every screen, outside scrollable content.
- **Accessibility checks** move to the shared package 0.2.16. The voice page tests stay the same.
- **Voice page targets** the Pitch slider and the voice search are at least 44 px high. They were 16 and 41 px.
- **New sessions** agents start a session for follow-up work without a question or a card, in every repo.
- **Design snapshot** moves to revision `45b9b1a4`, with the current component catalog and guides. The page looks the same.
- **Voice page buttons** Play, Stop, All, None and the two retry buttons use the shared button.
  A disabled button keeps readable text, and Stop has a red border while it works.
- **Voice page with large text** the page fits a narrow window at 200% text. It scrolled sideways before.
- **Voice page sizes** 21 gaps, sizes, corners and weights come from the shared design tokens. The page looks the same.
- **Design snapshot** the repo holds the pinned Workbench Soft design files for the
  voice page. `mise run lint` checks each file's hash and fails on a new raw color.
- **Voice page checks** each interaction has its own accessibility suite and runs in
  both themes, as version 0.2.9 of the checker asks.
- **100-line modules** plan the split before drafting and count the full module
  before each write or handoff.

- **implement-ticket** reads and moves the ticket with `twg`, the Atlassian CLI, in place of `acli`.
- **Fewer MUSTs** defaults in the workflow and code rules, such as tool choice,
  retries, the `TODO.md` format and question batching, are SHOULD now. Hard
  limits stay MUST.
- **Key words** MUST marks hard limits only, and agent docs MAY give reasons in
  plain prose. `keyword-check` now fails only on a lowercase key word.
- **Codex and Kimi Code** the installed pointer tells the agent to read each rules
  file before its first task, since neither client imports files.
- **Shorter rules** `workflow.instructions.md` and `code.instructions.md` keep
  only what every job needs, with a size test. `person-steps` is a new skill
  for steps only the person can take, and `git-worktrees` holds how to start a
  session. `feature-queue` no longer asks to wait for checks before a merge.

- Require direct GitHub links for pull request mentions in agent-written text.

- **Release discovery** explain why documentation-only changes do not publish
  a tag and where to find the latest instructions.

- **Manual installation** clarify how to copy a single skill with its required
  dependencies and supporting files.

- Require delegated coding briefs to name and load Split Work before repository edits.

- Require applicable organization specification register updates with plans,
  implementation progress, handoffs and verified closure.

- Require a published feature plan before implementation and durable task
  progress in every feature PR, including cloud and delegated sessions.

- **CI** expose the existing isolated installer journeys as `mise run e2e` and
  run the task in main Checks without removing the core or PowerShell tests.

- Add regression checks for mandatory split-work activation and safe delivery rules.

- Deliver independent ticket slices in separate immediately merged PRs.

- Ship independent app-audit fixes in separate PRs as findings arrive.

- Require split-work before repository changes across coding agents. Each
  independently testable safe slice gets its own immediate-merge PR.

- **Installer** document how to refresh a context-only installation without adding hooks, permission rules or MCP copies.

- Require repository-pinned formatting and lint on affected files before every coding-agent commit, including explicit cloud/API attempts and honest unverified results.

- **Accessibility test setup** cover failure when Chromium installation is terminated by a signal.

- **Accessibility test fixtures** cover tracked HTTP response termination and release ordering during service shutdown.

- **Rules installer** cover literal marker lookalikes and preserve user text across LF and CRLF files.

- **CI** pin mise-action v5.6.0 to its verified release commit.

- **Skill checks** cover local link fragments, missing references and ignored example or external links with regression tests.

- **Prose budget** cover exact line limits and mixed-file failure status with regression tests.

- **Skill catalog** cover exact metadata length limits, empty descriptions and invalid skill names with regression tests.

- **Keyword checks** cover front matter on CRLF files and managed block boundaries with regression tests.

- **Accessibility tests** wait for playback status recovery before checking that Play and Stop return to their idle states.

- **Legal check** cover use restrictions, permissive alternatives and missing or custom licenses with regression tests.

- **Keyword checks** cover independent list items and lowercase keywords in prose, inline code and quoted examples.

- **Voice test** cover pitch limits and explicit voice ID validation with regression tests.

- **MCP tests** keep the file permission regression tests within the formatter's line width.

- **MCP copy** create new configuration files with owner-only read and write access on POSIX. Existing permissions stay unchanged.

- **Voice test** reject non-string voice filters before constructing playback process arguments.

- **CI** pass relink hook fixture scripts over stdin and paths through environment variables to avoid native Windows command-line quote processing without weakening the hook assertions.

- **CI** correct relink hook regression test formatting so the required lint gate can run all existing tests.

- **Installer** quote apostrophes in checkout paths when generating Git relink hooks, so the hooks still invoke the exact installer.

- **Accessibility test fixtures** stop accepting connections before forcibly closing existing connections, with a regression test for shutdown ordering.

- **Keyword checks** reject malformed backtick fence openers as prose and resume checking only after a valid matching closer.

- **Prose budget** count fenced examples with matching marker types and valid closing lengths, so prose after a closing fence is counted correctly.

- **Skill checks** detect missing and extra repository skill copies as well as changed content, with regression coverage for both directions.

- guide-on-site: a tab where the person acts gets a title such as `>>> Claude Code: sign in as account-02 <<<`, the agent and the step, kept with a 500 ms timer since single-page apps reset it. The message quotes the title for Ctrl+Shift+A tab search and names the Chrome profile. A `>>> SIGN IN HERE <<<` tab was found at once among 100 tabs in 5 profiles.
- workflow, ship-change, git-worktrees: the agent picks a new branch itself before the first edit. Claude Code no longer calls `propose_branch` to ask the person. A branch the person names still wins.
- app-audit, reset-history: no `gh pr checks --watch` or `gh run watch`, which poll every few seconds on the gh login's shared quota. The audit PR merges at once, and main's checks get one read, then at most one every 10 minutes.
- **CI** schedule the full light and dark voice audits as independent browser suites without changing their assertions.

- **CI** batch native text-mode installer regression phases across all four instruction entry points, retaining byte checks and reducing full installer calls from 12 to 3.

- **Skill checks** cover the 480-character description limit with quoted and unquoted boundary cases.

- **CI** run two isolated accessibility browser suites at a time in CI, retaining serial local runs and every existing check.

- **CI** correct formatting of the browser preparation regression test so the main lint gate can run the existing tests.

- **CI** install only the Playwright headless Chromium shell for accessibility tests, keeping the custom executable override and all existing checks.

- **Installer** scan existing instruction references once per file instead of rendering the same text for every rule. Manual links, managed blocks and original text stay unchanged.

- **Turn voice checks** both transcript readers retain their results when closing the file fails. Regression tests inject the error and verify that cleanup runs once.

- **Code rules** require the 100-line source module limit and CI enforcement, prevent legacy growth, and prohibit unapproved exceptions.

- **voice-test checks** register the empty-search browser checks as independent suites for both themes, preserving the accessibility gate.

- **Turn voice** ignore named pipes in transcript lookups on POSIX, so a missing writer cannot stall the completion cue.

- **Turn voice on macOS** session-title lookup searches the transcript backwards in blocks instead of decoding the whole file, while still finding older titles and ignoring malformed records.

- **Turn voice on macOS** repeated uncached speech clips share one fetch job without changing playback order.

- **voice-test search** empty search results use a persistent status region, so screen readers receive feedback without moving keyboard focus.

- **voice-test groups** the last selected voice group stays focusable and exposes its unavailable toggle action; selecting another group restores it.

- **voice-test search** the search field uses its visible label for screen readers and voice control. Keyboard opening and both themes have independent browser regression tests. When voice results reload, focus stays on the same voice or group, or returns to search if that choice disappears. Retrying a failed voice list keeps keyboard focus at the voice picker. Playback reconnection returns focus from the disappearing status check to an enabled playback control. Starting, stopping and completing playback retain keyboard focus when controls become disabled. The pitch slider keeps a stable accessible name and exposes its current value in Hz. Playback events no longer scroll the page or jump away from earlier log entries. The playback log is keyboard focusable with a visible focus ring.

- **Turn voice** outcome selection reads a bounded transcript suffix while preserving Unicode and the final marker. Task-title lookup remains separate.

- **Main-first acceptance regression** shared agent instructions and a focused test now require immediate merge before optional browser, screen-reader, emulator or physical-device acceptance, preserving production gates and truthful verification.

- **Main-first skill consistency** app-audit, implement-ticket and rewrite-repo MUST request guarded merge immediately without waiting for optional PR checks. Main validation and repair MUST follow; GitHub-required restrictions remain binding.

- **Main-first for every agent** agents MUST request guarded PR merge immediately, without waiting for optional branch CI. Main Checks, AutoHeal and release verification MUST run afterward; required GitHub protections MUST remain enforced.

- **Shared agent context** the context-only installer now connects public rules to Codex, Claude Code and OpenCode without changing hooks or MCP. A skill catalog helps agents select only relevant instructions, honors repository scope, and guides GPT and Claude sessions through authorized sources.

- **voice-test recovery** filters retain keyboard focus. Native voice choices load without a CDN. Playback reconnects to the current server state and offers Check playback status after a lost connection. Stop ends the owned playback process tree and waits for confirmed exit; timed-out retries release their listeners.
- **icon-styles notes** a visible label names the refinement field. Failed sends retain the chosen icon and note.

- **Clean checkout** `install.sh` writes its relink hooks into `.githooks/`, the hooks folder of this repo, so each clone showed three untracked files and the workspace pull stopped on them. `.gitignore` now skips `post-merge`, `post-checkout` and `post-rewrite` there.
- **Generate accessibility tests** `add-a11y-tests` applies the shared codemod
  after previewing its changes. It completes real fixtures for reviewed cases,
  verifies repeatability and keeps directory coverage and rendered audits in CI.

- **Verified PRs before delivery** every change now uses a branch and PR.
  Agents wait for applicable checks on its current head and preserve required
  reviews. They guard the merge SHA and verify main checks and the actual
  release afterward. Queue, ticket, audit and rewrite rules use the same
  gates. Rewrites preserve history unless a separate reset is requested.

- **voice-test accessibility** the page now keeps keyboard navigation working and names the voice checkboxes. Expanded voices stay above the playback controls without covering them. Chromium checks cover both themes and the playback states with the shared accessibility matcher. The progress mod still needs an audit through its real platform renderer.

- **turn-voice stays quiet over other sound** the voice talked over songs, films and meetings with the microphone off. While another app plays sound, the hook now plays only the cue. Windows reads the Core Audio session meters, a Mac asks Core Audio which processes play, and `TURN_VOICE_PLAYING=1` or `0` forces it.

- **TODO.md in three headings** each `TODO.md` line now sits under `## Code`, `## Setup` or `## Other` and ends with the skill it came from, such as `[play-release]`. Code an agent can do and console steps for the owner no longer mix. The skills that wrote their own `## <skill>` section tag their lines instead, and `reddit-comments` keeps posted threads in `docs/reddit-comments.md`.
- **TODO.md holds only changes** agents filled `TODO.md` with device tests, run checks, waits and notes that ask for no change. The workflow rules now keep only lines that ask for a change, and an agent that opens the file deletes the rest. The `TODO.md` write hook says so, and `app-audit`, `play-release`, `seo-setup`, `ads-setup`, `marketing`, `launch` and `store-media` stop writing such lines.
- **lyrics without stacked words** a chorus opened with "Kinetic, kinetic" twice over. `lyrics` now bans a word repeated as filler inside a line or a part, the title included, and lets the title sound once per chorus.
- **lyrics stops at the text** an agent asked to "make me a song" wrote the lyric, then made the track on Suno unasked. `lyrics` now ends with the lyrics and a suggested Suno style line. A request for the audio goes to `suno-song`.
- **lyrics in every language** `lyrics` gets verse rules for French, Russian, German, Spanish, Italian and Portuguese besides English: how to count syllables, what rhymes, and the grammar to check, such as French elision and agreement. Any other language follows the tradition of its own poets.
- **lyrics** a new skill writes song lyrics with an intricate plot and a twist, one metre per part, perfect rhymes that hold in British and American English, and only real native phrases. It checks every line for language, rhyme, rhythm and plot in passes until one is clean, and rolls back a fix that makes the song worse. `install.sh` links it into every agent on the machine.

- **Play notes from CI** `play-release` passes `whatsNewDirectory` in its CI upload, so a production release no longer goes out with empty notes.
- **No global Gradle stop** an agent ran `./gradlew --stop` before a worktree removal, and it killed a lumiere-player Release on the CI runner of the same PC, since every checkout of one Gradle version shares its daemons. `git-worktrees` and `hung-process` now build with `--no-daemon`, end only the processes whose command line holds the worktree path, and ban `gradlew --stop` and a kill of a Gradle or Kotlin daemon.

- **e2e-walk** reads the release tags from `archon/apps.json` of the workspace, where Archon now sits.

- **Detailed steps for the person** a Memories script opened a Play Console link without the developer and app ids, and the person couldn't find the App access page. "Steps for the person" now asks for a full deep link with every id, found by API, the repo or Chrome and opened once to check it, plus each button's label and place on the page, what to type and what the person sees once it worked. `guide-on-site` says the same.
- **Questions last** a session no longer stops halfway to wait for the person. "Decisions for the person" of the workflow rules now has the agent do each step that needs no answer first, go ahead on any reasonable default and name it in the final answer, and put the questions left in one `AskUserQuestion` call at the end. `implement-ticket`, `create-pr`, `git-worktrees`, `launch` and `marketing` drop the questions they asked at the start.
- **Sessions start without a worktree from the app** starts with `use_worktree: true` into `guitar-upscale` still failed with "could not anchor this repository". The app's record anchored `C:\WBS\guitar-upscale` to the git dir of `strange-almeida-f8c0fe`, an app worktree removed before the last fix. The workflow rules now start each session for another repo with `use_worktree: false` and `cwd` set to its main checkout, and the brief tells it to make its own worktree through `git-worktrees`. A failed start gets that retry at once, in place of a step for the person.
- **Sessions keep their folder** new sessions in a repo failed with "could not anchor this repository" once an agent left its app worktree with `cd` and removed it. `remove-merged.sh` now keeps each worktree under `.claude/worktrees/`, the skill runs its `cd` in a subshell, and the workflow rules start each session with `cwd` set to its repo and keep it in its worktree.
- **create-pr tells the reviewer how to review** the body gets a How to review section after How it works now: the file to open first, a numbered reading order with what to check in each file, a map of which file calls which, and the parts to skim, such as lockfiles. A PR of one or two files gets one line instead.
- **ship-change** the `ship` skill takes the name `ship-change`. Claude Code now has its own `/ship` command, which starts only from a line the person types, and it hid the skill, so an agent's Skill call stopped with "Nothing started".
- **Workflow and code rules** `workflow.instructions.md` and `code.instructions.md` move here from the private repos, so a work laptop on macOS gets them too. The install links them beside `writing-style.instructions.md` and wires each one into `CLAUDE.md` and the Codex and Kimi `AGENTS.md`. Steps for the person take a `.ps1` on Windows and a `.sh` on macOS and Linux.
- **ship, feature-queue, mcp-setup** move here from `agent-skills-private`, with the studio paths and the vault project taken out.
- **One script for the person** `guide-on-site`, `play-release`, `ads-setup` and `seo-setup` put each step they can't reach into one script per task, `scripts/person-steps/<task>.ps1`, in place of numbered clicks. The script runs each CLI step, skips the done ones on a rerun, and waits only for a login, a CAPTCHA, a secret or a payment. The person gets one PowerShell 5.1 line that runs it, and the `TODO.md` hook says so.
- **Progress bars** the new `progress` mod gives Claude Code a `report` tool that draws text bars for the script, the step and the whole task with minutes left, a Progress pane beside the chat, and a reminder after 60 seconds with no report. `install.sh` names `mods/` in `CLAUDE_CODE_PLUGIN_DIRS` of `~/.claude/settings.json`, and `--uninstall` takes it out.
- **play-release signs local builds with the release key** a local APK or AAB takes the key the release uses, read from the vault into a temp file when no local copy exists, so it installs over the release and the app keeps its data. A script that can't get the key stops before the build, in place of a quiet debug key fallback.
- **Faster install on Windows** `install.sh` links the skills of each agent folder with one `ln` and removes them with one `rm`, in place of one process per skill. A process start costs 0.1 s to 0.5 s in Git Bash, so an install in a fresh home drops from about 30 s to 12 s on a busy PC, and `mise run test` finishes in minutes.
- **create-pr logs each step** a PR an agent wrote gets a numbered Step by step list in the order of the work: the pages and repos read, the files used as a template, each exact command with its failures, the files saved, each commit, the push and the PR. A reader redoes the work from the body alone. A draft PR opened early gets the list brought up to date before it goes ready.
- **app-update offers again on each return** the dialog comes back at each start and each return from another app until the update is installed. It names the installed and the new version, and the mobile data warning stands out.
- **create-pr says how the work was done** the PR body adds how it worked before and, for an agent, how it did the work: the skills it used or changed and the code it read, with the reason. A skill or tool with no screen still gets the before and after flow. The prose cap goes from 20 to 30 lines.

- **No release for docs** Release runs the shared `affected` step of `workbench-soft/ci` with `since: release`, so a push that changed only Markdown or `docs/` since the last tag cuts no release. Proof with `affected.ts --since release`: code commit `75708ba` gives `run=true`, docs commit `4f89a2b` gives `run=false`.
- **git-worktrees on another drive** `remove-merged.sh` puts the trash beside the worktree, so a worktree on `D:` with its repo on `C:` goes in a second. Before, the move copied it across drives, hung on `node_modules` and failed on pnpm junctions.

- **visible-work** a new skill: each step an app takes shows on screen while it runs, a wait names its step, and a "play" plays without a second tap. The UX lens of `reviewer` looks for a silent step.

- **Site links** e2e-walk and store-media name `workbench-soft.com`, where `workbench-soft.github.io` now forwards.

- **Install keeps your settings** the turn-voice install leaves your global `uv` pin alone, and a no at the `install.ps1 -Uninstall` question keeps the turn-voice hooks too.

- **reddit-comments says you made it** a draft that names or links your own repo, app or site says so in plain words, as the FTC and ACCC rules ask.

- **Decisions stay out of TODO.md** the hook on a `TODO.md` write drops `(decision)` and tells the agent to ask the decision now, with 2 to 4 options to click.
- **turn-voice updates on a pull** Windows rebuilds the hook when its code changed, and a Mac without the Xcode tools gets no install dialog.

- **turn-voice on a call** while Zoom, Google Meet or another app holds the microphone, only the cue plays. The voice reads 30% faster, and a phrase gets all its clips in one edge-tts process, so a new title speaks seconds sooner.

- **Lighthouse pin** the web quality lenses run Lighthouse 12.8.2, since `mise` refuses 13.6.0: its `chromium-bidi` lost the trusted publisher.

- **Web quality lenses** `reviewer` pairs the performance, UX and security lenses of a web page with the Lighthouse based skills of `addyosmani/web-quality-skills`, pinned to a commit, and measures the build with Lighthouse. The simplicity lens now checks maintainability, and the UX lens checks TalkBack and VoiceOver names on native screens.

- **Site tasks to the end** `guide-on-site` does the whole task in Chrome unasked and presses each consent, accept and permission prompt. `store-media` sends the Play listing for review itself. A Claude Code hook reminds the agent on each `TODO.md` write to finish the task first and to name what stopped it.

- **domain-check and add-skill** the `risky` row names unread trade mark results, and add-skill runs `mise run lint` and `mise run test`.

- **git-worktrees** agents remove a merged worktree, its branch and the remote branch themselves. `scripts/remove-merged.sh` checks that the PR merged and nothing is left unsaved, and the install allows it and the git cleanup commands in Claude Code and Codex, so auto mode no longer denies them.

- **turn-voice on a Mac** `install.sh` gives Claude Code, Codex and Kimi Code the spoken turn end on macOS too: the same cues, phrases and voices, played through `afplay`. `TURN_VOICE_LANG=en` picks English.

- **Agent hooks** the install adds the time hook, the Chrome only hook and the archive block to Claude Code, the time hook to Codex and Kimi Code, and copies the MCP servers of Claude Code to both. They move here from `agent-skills-private`, along with the `guide-on-site`, `hung-process` and `rewrite-repo` skills.

- **Older runs stop on GitHub** a newer push to `main` cancels the Checks and the release build of the older commit through `concurrency`, with the local-ci page off too.

- **git-worktrees** an agent in a worktree doesn't run `git stash`, since every worktree of a repo shares it. Work goes aside in a WIP commit or a `git diff` patch. The lens brief of `reviewer` and `app-audit` carries the same line.

- **Lint before the push** a pre-push hook runs `mise run lint`, so a lint or format error stays on the PC instead of failing Checks on `main`.

- **icon-styles** the picked icon now shows beside the app name in the header, the home page and the site nav. Right after the merge the agent updates Google Play, AdMob and AdSense through `store-media`, unasked.
- **Docs** `docs/features.md` gets a heading per skill with its spec. The README, the architecture, the user flows and the launch and session end specs match the code: Release after `check` through `workflow_run`, turn-voice in Codex and Kimi Code, the new skill behaviour of the week.
- **install.sh** a piped install restores only the files deleted by hand in `~/.agent-skills`, and keeps your edits to the rules there.
- **CI** `mise run lint` stops naming the deleted `wait-for-checks.sh`, so `check` passes on `main` and releases go out again.
- **CI** Release starts on `workflow_run` once Checks pass on `main`, one at a time. It no longer holds a PC runner while it waits, which starved Checks and timed releases out.

- **icon-styles** the pick server reads the request body before it answers 403, so Windows no longer resets the socket and the preview test stops failing.
- **git-worktrees** the background trash delete names `C:\code\.trash` again, with its backslashes.
- **translations** the examples name the pattern in place of paths in private repos.
- **implement-ticket** waits on another session that holds the same files, in words that need no private skill.
- **CI** one release runs at a time again, so two quick merges can no longer pick the same tag. A push to `main` keeps its check run, which Release waits for, `wait-for-checks.sh` gets linted, and each script gets its run bit. The docs lose a pasted "Release build timing" block.
- **Parallel release builds** releases build beside checks after a push. Only publication waits for matching checks; open PRs hold no build.

- **implement-ticket** follows repo checkout rules and can use a clean default branch when the repo allows it.

- **Checks** fix the architecture diagram link and the new-flow label so skill validation passes.
- **Tests** stop the icon preview server before closing its socket so Windows tests do not race.

- **turn-voice** the cue and the voice play as one sound, with no gap between them, so the first word "Агент" comes through whole.
- **turn-voice** the Codex Stop hook prints `{}` and returns in about a second, since the speaking copy no longer holds the hook's pipes.
- **turn-voice** Codex and Kimi Code speak the end of each turn too. The hook returns at once and speaks from a child process.
- **install.sh** wires the writing rules into `~/.kimi-code/AGENTS.md` for Kimi Code.
- **turn-voice** drops the emoji from the session title before it speaks, so the ✅ or 👤 marker prefix stays silent.
- **Skills** each description fits 480 characters, down from 1024, since every session loads them: the triggers in English and Russian and the result stay, the long lists go.
- **reviewer** a new core that **review** and **app-audit** both load. It starts one subagent per lens on the strongest model, fetches a skill from skills.sh for a domain lens such as legal or SEO, and adds two lenses: PR size, and free maintained libraries over hand-written code.
- **one-pager** a new skill: a spec, a design doc or a write-up gets the full text first, then a one-pager on top that fits one screen. **specs** writes each spec this way.
- **create-pr** and **review** draw each diagram as a Before and After pair, with nodes coloured green new, amber changed, red removed, gray unchanged, and **architecture** does the same for a restructure.
- **ads-setup** the dev device reference passes the word check again.
- **ads-setup** an app site gets a home page with 300 words of visible, server-rendered text and 5 content pages before it goes into AdSense, and the account applies with one site at a time. 4 app sites with a map, a fretboard or a button on the home page got the whole account refused. The word count runs through `perl`, since `sed` strips a one-line page from the first `<script>` to the last.
- **translations** a new skill: each string a person sees reaches every language in the same change, and English errors from native code map to translated keys.
- **ads-setup** and **play-release** read and write AdMob, AdSense and Play through their MCP server or API first, and keep the browser for the pages the API lacks. play-release adds the service account to each new app.
- **git-worktrees** gives a worktree for an Android build a short name, since Windows fails past 260 characters, and names the Gradle daemon as the usual holder of a locked folder.
- **demo-media** retakes a frame that shows the host name of the machine.
- **git-worktrees** a finished worktree moves to a `.trash` folder beside the repos in under a second, and the delete runs in the background. `git worktree remove` held the agent for minutes on the `node_modules` of a Windows worktree.
- **ads-setup** an app with ads hides them on the developer's own device, with a Show test ads switch in Settings that only that device sees.
- **Docs** each heading of `docs/features.md` links its spec, and each feature that had no spec got one.
- **specs** a repo with `docs/features.md` ends each feature section with a link to its spec, and `docs/features.md` here does the same.
- **turn-voice** the phrase always splits into Russian and English runs, even with one voice, and the default voice is `de-DE-SeraphinaMultilingualNeural`.

- **Markdown** markdownlint-cli2 lints the docs in `mise run lint` and CI.

- **Key words** each paragraph and list item of every skill, reference, `AGENTS.md` and the instructions file states its rule with MUST, SHOULD or MAY. `scripts/keyword-check.mts` fails lint on a rule without one.
- Specs: one file per feature under `specs/`, with each dated spec moved in as an entry under `## Changes`.
- **Security** the voice-test and icon-styles local pages answer only their own page. Another site open in the browser could play voices, or post a fake icon pick that the agent read as the person's answer.
- **install** a failed temp write leaves `CLAUDE.md` as it was, where before it emptied and deleted the file.
- **turn-voice** `settings.json` gets written through a temp file, so Claude Code never reads half of it. Two hooks at once speak once, a title ending in `\` still speaks, and a long transcript gets read line by line.
- **domain-check** a name with trade mark results past the pages read shows as risky, and a reply cut off mid body gets a retry.
- **voice-test** a failed Play shows its error on the page, and only the latest filter click fills the voice list.
- **reddit-comments** a thread whose page failed to load stays "error" after Enter, so a later run doesn't skip it as posted.
- **legal-check** a "SEE LICENSE IN <url>" license gets flagged again.
- **CI** `mise run test` runs the skill checks, the new unit tests and the install test. actionlint lints the workflows, Dependabot updates the pinned actions, and the compiled `.pyc` left git.
- **turn-voice** a turn that ends `👤 !!!USER STEPS!!!` rings a doorbell and says "did its part, your steps wait on" the task, apart from a finished one.
- **demo-media** lessons from the first run on tickalot: the capture tools sit in the `demo` task, ffmpeg comes from the Gyan build on Windows, one browser context records the whole run, and the frame check also looks for wrong emoji and for web content with people.
- **CI** mise installs oxfmt with npm, so `oxfmt --check` finds its own dependencies on the Windows runner again.
- **git-worktrees** a leftover worktree folder gets removed by its full path, since the safety check blocks `rm -rf` on a variable.
- **mise** each new worktree of a repo gets `mise trust`, so its first command doesn't stop on an untrusted config.
- **Session end** the agent doesn't archive its session. The person archives it once they see the work is done.
- **turn-voice** one multilingual woman, `en-US-AvaMultilingualNeural`, reads the whole phrase in one fetch, and the phrases are in Russian by default. `install.ps1 -VoiceLang English` switches them back.
- **architecture** the Decisions section of `docs/architecture.md` gives each choice a heading: what was picked, why, the trade-off, each rejected rival with the reason it lost, and the cost to undo. The repo's own `docs/architecture.md` follows it.
- **CI** every text file checks out with LF, so `oxfmt --check` passes on the Windows runner.

- **Lint and format** ruff checks the Python, oxlint the TypeScript, oxfmt formats every file, shellcheck and shfmt the scripts. CI runs `mise run lint`. The `mise` and `architecture` skills name oxlint and oxfmt in place of ESLint and Prettier.

- **legal-check** a new skill lists the legal risks of an app: copyleft and unclear licenses, data SDKs with no privacy policy, sensitive permissions, trade marks and store policy. It writes `docs/legal-risks.md`, fixes the safe items in a PR and puts the rest in `TODO.md`.
- **e2e-walk** walks the build on the phone that the Archon Apps tab names, and knows the release tags that differ from the repo name.
- **icon-styles shows the icons** the skill sends a picture of all 10 drafts into the session before it asks for a pick, so a picker that fails to render still leaves them visible.
- **e2e-walk** a new skill installs the newest release on an emulator, the phone over adb, the web or Windows, walks each main flow and reports pass or fail. It skips each control that deletes, resets, signs out or sends, in all 9 app languages, and writes the bugs to `TODO.md`.
- **voice-test** a pitch for each voice: `--pitch -10` and a Pitch slider on the page. `turn-voice` speaks with that pitch after `install.ps1 -RuPitch -10 -EnPitch 5`, and a reinstall keeps it.
- **demo-media** a new skill runs the app with made-up demo data, takes screenshots and short videos on the web, the desktop or a phone over adb, checks each frame for real people and private data, and shows them in the README from `docs/screenshots/`.
- **store-media** a new skill uploads those shots, the promo video and the icon to Google Play, checks AdMob and AdSense, and swaps the icon on the site, the GitHub preview and each installer.
- **marketing** Reddit posts attach the shots and the GIF from `docs/screenshots/`.
- **app-audit** each lens agent fixes its own findings in its own worktree, one commit each. The main agent checks and cherry-picks each commit as soon as its report lands, so fixes start before the slowest lens ends.
- **voice-test** the voice dropdown is a checkbox tree from Web Awesome. A group's box ticks or unticks all its voices.
- **voice-test** the window is now a page in an Edge app window: pick the line, the groups and the languages, then tick voices in a dropdown. No console windows pop up. The README and the docs describe it and the flags.
- **Windows paths** the skills name Windows paths such as `%USERPROFILE%\.android-keys`, `Ctrl+F` before `Cmd+F`, and `winget` before `brew`. The README lists the Windows install first, and `voice-test` shows its cache folder again.
- **icon-styles** a new skill draws 10 icons for the repo's app in 10 styles it picks for the theme. You click one in a picker in the chat, or ask for a redo with a comment, and a script exports it to PNG, `.ico`, Android, iOS, Expo and PWA sets. All 10 drafts get committed to `design/icons/<date>/`.
- **voice-test** `--line en`, `ru`, `mix` or `chunks` plays one of the 4 lines per voice. `voice-test.cmd` opens a window to pick the line, women, men or children, and the voices, then play them.
- **reddit-comments** a new skill picks Reddit threads the repo can answer, drafts a reply in a human voice, and a Playwright script types it into the comment box in Chrome. The person presses Comment.
- **Releases** each push to `main` that passes `check` gets a GitHub release such as `v2026.10.30.1`. Its notes list the commits since the release before.
- **turn-voice** Claude speaks the end of a turn in English by default, in
  the British voice `en-GB-MaisieNeural`, whatever the review language.
  `install.ps1 -VoiceLang Russian` switches the phrases to Russian.
- **Rules file** `writing-style.instructions.md` holds only the writing rules now. The spec, ship, TODO and session end rules were one setup's process, so the install no longer adds them to every agent.
- **Audit fixes** `domain-check` keeps accented letters, a voice picked for turn-voice survives a reinstall, turn-voice drops clips unplayed for 30 days, and CI runs the install on Linux.

- **Docs** `docs/features.md` and `docs/architecture.md` give a high level view with a diagram.

- **Public** the first public release: writing, review, PR, ticket, audit, architecture and launch skills, with one installer for about 50 agents.
