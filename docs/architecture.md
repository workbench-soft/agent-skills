# Architecture

The repo is plain Markdown and scripts. No server and no build. The installer links one clone into each coding agent.

```mermaid
flowchart LR
  repo["Clone ~/.agent-skills<br/>skills/*/SKILL.md"] --> install["install.sh / install.ps1"]
  install -->|links| claude["Claude Code"]
  install -->|links| codex["Codex"]
  install -->|links| other["Cursor, Copilot and more"]
  install -->|links| kimi["Kimi Code"]
  claude --> hook["hooks/turn-voice<br/>C#, speaks at turn end"]
  codex --> hook
  kimi --> hook
  ci["check: lint, check-skills.py,<br/>check-prose-budget.py, tests"] --> repo
  ci -->|passes on main, workflow_run| release["Release: tag and notes"]
```

| Part      | Technology                 | Job                                                                 |
| --------- | -------------------------- | ------------------------------------------------------------------- |
| Skills    | Markdown with front matter | Instructions the agent loads on a match                             |
| Installer | POSIX shell, PowerShell    | Links the skills into each agent                                    |
| Hook      | C#                         | Speaks a line at the end of a turn                                  |
| Checks    | Python, TypeScript         | Checks the skill format, key words and text length                  |
| Release   | GitHub Actions, shell      | Tags each push to main once its checks pass and publishes its notes |

## Decisions

### Skill format: one Markdown folder per skill

- **Picked** `skills/<name>/SKILL.md` with frontmatter, in the Agent Skills format, plus `references/` files the skill loads on demand.
- **Why** Claude Code, Codex, Cursor, Copilot and about 50 more agents read this format, so one file serves each of them.
- **Trade-off** an agent pays tokens for each line on every run, so each skill keeps a prose cap of 300 lines. No code enforces a rule, only the agent reading it.
- **Rejected** a rules file in each agent's own format, such as Cursor rules or Copilot instructions: one copy per agent, and the copies drift.
- **Cost to undo** high: every skill, the checks and the installer assume this layout.

### Install: one clone linked into each agent

- **Picked** `install.sh` links the folders of one clone into each agent found on the machine. Git hooks in that clone relink after a `pull`, `merge`, `checkout` or `rebase`.
- **Why** an edit to a rule reaches each agent at once, and a new skill shows up without a manual rerun.
- **Trade-off** a Windows machine without Developer Mode gets junctions and a copy of the rules file, so an edit to that file needs a rerun.
- **Rejected** a copy per agent: Git Bash turns `ln -s` into a copy, and then an edit reaches none of the agents.
- **Rejected** a rerun by hand after each pull: `rewrite-repo` landed on `main` and the agents missed it until the next run.
- **Cost to undo** medium: `install.sh`, `install.ps1`, their CI jobs and the README.

### Mods: `CLAUDE_CODE_PLUGIN_DIRS` names `mods/`

- **Picked** `claude/install-mods.mts` adds each folder in `mods/` to `env.CLAUDE_CODE_PLUGIN_DIRS` of `~/.claude/settings.json`. Claude Code loads each one as a plugin in every session, the desktop app's included, and reloads it from the clone on a pull.
- **Why** a marketplace install runs a copy, so a pull would need `claude plugin update`. The env list reads the clone itself.
- **Trade-off** a running session sees a new mod only after a restart.
- **Cost to undo** low: `mods/`, `claude/install-mods.mts` and its line in `install.sh`.

### Agent hooks: a Node merge from `claude/hooks.json`

- **Picked** `install.sh` runs `claude/install-hooks.mts`, which puts each group from `claude/hooks.json` into `~/.claude/settings.json` and from `agents/codex-hooks.json` into `~/.codex/hooks.json`. `agents/kimi-hooks.mts` and `agents/sync-mcp.mts` write marked blocks for Kimi Code and Codex.
- **Why** a JSON merge in `sh` breaks on the person's own hooks, and Node is already pinned in `mise.toml`.
- **Trade-off** without Node the install skips the hooks and says so.
- **Rejected** a copy of the settings file: it would wipe the person's own hooks.
- **Cost to undo** low: `claude/`, `agents/` and the `agent_hooks` step of `install.sh`.

### Installer language: POSIX sh, with a PowerShell wrapper

- **Picked** one `install.sh`. `install.ps1` finds the bash of Git for Windows, installs Git through `winget` when it is missing, and runs `install.sh`.
- **Why** the org stack puts installers in POSIX `sh`, and a Mac and a Linux box come with it. One script means one set of agent paths to keep.
- **Trade-off** Windows needs Git Bash, and the script carries Windows quirks such as `cygpath` and `mklink /J`.
- **Rejected** a full PowerShell installer beside `install.sh`: two copies of each agent path, and CI would need to prove both agree.
- **Rejected** only a `sh` command in the README: a Windows user opens PowerShell first.
- **Cost to undo** medium: the installer and both CI install jobs.

### Turn end voice: a C# hook built on the machine

- **Picked** `hooks/turn-voice/turn-voice.cs` and `sound.cs`, which `install.ps1` builds with the `csc.exe` that ships with Windows. It wires the exe into `~/.claude/settings.json`, `~/.codex/hooks.json` and `~/.kimi-code/config.toml`. `sound.cs` joins the cue and the voice into one `PlaySound` call, so the first word comes through whole. `call.cs` keeps the voice quiet while an app holds the microphone, `playing.cs` while another app plays sound, and `fetch.cs` gets a phrase's clips through `fetch.py` in one Python process.
- **Why** `csc.exe` is already on each Windows PC, so the hook needs no SDK or download to build.
- **Trade-off** the hook runs on Windows only, and it is C#, which the org stack keeps out of new code.
- **Rejected** the agent playing a sound itself: the agent skipped it, so the person heard no sound.
- **Rejected** a Rust or Node player: it would need a toolchain or a runtime on each machine to build or run. The code supports this reason, and no spec records it.
- **Cost to undo** medium: the player, its installer and the hook entries in the settings file.

### Turn end voice on a Mac: a Node twin of the C# hook

- **Picked** `hooks/turn-voice/turn-voice.mts`, with its logic in `voice.mts`, `sound.mts`, `fetch.mts` and `call.mts`. `call.mts` builds `mic.swift` once with `swiftc` to ask Core Audio about the microphone. Node runs it from the clone, and `afplay` plays the cue and the voice. `install-mac.mts` writes the same hook groups as `install.ps1`, and `install.sh` runs it on macOS.
- **Why** `csc.exe` and the Windows audio calls are missing on a Mac, and Node is already pinned for the agent hooks.
- **Trade-off** two `afplay` runs leave a short gap between the cue and the voice. The logic lives twice, in C# and TypeScript.
- **Rejected** a Swift build with the Command Line Tools: no Mac in CI to build and check it on.
- **Cost to undo** low: the `.mts` files and the Darwin step in `install.sh`.

### Voice: one multilingual edge-tts voice for the whole phrase

- **Picked** the free Microsoft neural voices through `edge-tts`, which mise installs. `de-DE-SeraphinaMultilingualNeural` reads the phrase, Russian by default. The phrase always splits into Cyrillic and Latin runs, each fetched apart, and the voices passed to the installer may differ. Each clip is cached in `%LOCALAPPDATA%\turn-voice`.
- **Why** the person wants one woman for both languages. The person wants the phrase cut by language every time.
- **Trade-off** a new phrase needs the network. A failed fetch leaves only the cue.
- **Rejected** the Windows voice in `System.Speech`: robotic, and it read a phrase a second time after an `edge-tts` timeout.
- **Reversed 2026-11-01** a multilingual voice fed run by run once guessed a short Latin run as French. The person asked for the split anyway, so it is back.
- **Rejected** `ru-RU-SvetlanaNeural` with `en-GB-MaisieNeural`: two different women in one phrase.
- **Rejected** one British voice for the whole phrase: `edge-tts` has no British voice that reads Russian.
- **Cost to undo** low: the defaults in `hooks/turn-voice/install.ps1`.

### Rules on every turn: writing rules only

- **Picked** `writing-style.instructions.md` holds the short writing rules. The installer adds it to `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.kimi-code/AGENTS.md` and the VS Code prompts folder.
- **Why** the agent follows the rules before the `writing-style` skill loads.
- **Trade-off** the file costs tokens on every turn, and it has to stay in step with the full skill.
- **Rejected** the spec, ship, TODO and session end rules in the same file: they made a new user's agent merge PRs and add ads unasked. They moved to the owner's own rules, outside this repo.
- **Rejected** the skill alone: the agent writes its first lines before it loads a skill.
- **Cost to undo** low: one file and the lines in `install.sh` that wire it.

### Checks: Python scripts with no packages

- **Picked** `scripts/check-skills.py` and `scripts/check-prose-budget.py`, standard library only. `scripts/keyword-check.mts` checks that each rule in an agent doc holds a key word such as MUST. `mise run test` runs them with the unit tests in `tests/` (`unittest` and `node --test`, no packages) and the temp home install.
- **Why** they check what a Markdown linter can't see: the `name` equals the folder, the description fits the 480 character cap, under the 1024 of the Agent Skills format, since every session loads it, links resolve, banned words stay out, and the prose stays under its cap. No record says why Python won over TypeScript.
- **Trade-off** the org stack puts scripts in TypeScript and keeps Python for libraries Node lacks, so these scripts are an exception.
- **Rejected** markdownlint alone: it checks Markdown syntax and none of the skill rules.
- **Cost to undo** low: two scripts and their CI steps.

### Lint and format: oxfmt, ruff, shellcheck, shfmt and actionlint

- **Picked** `mise run lint`: ruff for Python, oxlint for TypeScript, oxfmt and markdownlint for Markdown, oxfmt for config, shellcheck and shfmt for shell, actionlint for the workflows.
- **Why** the org stack wants a linter and a formatter for each language, with one tool per job.
- **Trade-off** oxfmt pads the tables in each skill, so a small edit can rewrite a whole table.
- **Rejected** ESLint and Prettier: the org stack bans them, and the `mise` and `architecture` skills now teach oxlint and oxfmt.
- **Cost to undo** low: `mise.toml` and the formatted files.

### CI and releases: GitHub runners, date tags

- **Picked** `check.yml` runs on `windows-latest` for the PowerShell install and on `ubuntu-latest` for `sh`. `release.yml` starts on `workflow_run` once `check` passes on a push to `main`, one release at a time, then tags the commit with a date version such as `v2026.10.30.1`. A failed `check` or a PR run starts no release.
- **Why** the repo is public, so GitHub runners cost 0 minutes and fork code stays off the PC. Before the Release workflow a merge left no tagged point to go back to.
- **Trade-off** a release holds notes only, since the repo builds no file.
- **Rejected** the self-hosted `[self-hosted, local]` runner: the org keeps it for private repos, and a fork PR would run on the PC.
- **Rejected** a Linux-only check: it misses `install.ps1` and the `turn-voice` build.
- **Rejected** Release on each push beside `check`, waiting in `wait-for-checks.sh`: the wait held a runner, and with every runner busy `check` starved and the release timed out.
- **Cost to undo** low: two workflows and their two scripts.

### Voice audition: browser controls and a Node playback backend

- **Picked** `skills/voice-test/ui/` holds browser controls and their local HTTP entry point; `skills/voice-test/backend/` owns child processes, playback state and termination.
- **Why** the process tests need real Node and Python descendants, while the UI tests need a rendered page. The backend tests remain in `mise run test` and strict TypeScript checks; the browser suite keeps its accessibility, keyboard and reconnect assertions.
- **Trade-off** shared request and playback types stay in `ui/types.ts` until another client needs them.
- **Cost to undo** low: imports, two test globs and the TypeScript include list.
