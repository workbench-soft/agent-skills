# agent-skills

Skills for a coding agent: write like a person, review code, do a ticket, open
a pull request and answer the review threads. One skill audits a whole app and
fixes what it finds. Another set takes a site live with search, ads and Google
Play, then brings in the first users.

## Install

Local agents MAY use one shared checkout. The installer links skills into
supported agents, including Claude Code and Codex. OpenCode reads the common
`.agents/skills` directory. Cloud chats MUST use their own account or project setup.

### Windows

In PowerShell:

```powershell
git clone https://github.com/workbench-soft/agent-skills "$HOME\.agent-skills"
powershell -ExecutionPolicy Bypass -File "$HOME\.agent-skills\install.ps1" -Lang English
```

The script finds the bash that ships with Git for Windows and runs the same
installer through it. Without Git, it installs Git through `winget` first. The
macOS lines below also work unchanged in Git Bash.

- **Developer Mode** MAY stay off. The agents then get a junction to each
  skill folder, and a copy of each rules file.
- **While it is off** rerun the install after each edit to a rules file, so
  the copy stays current.
- **Turning it on** Settings, then System, then For developers. The next
  install then makes real symlinks.

### macOS and Linux

```sh
git clone https://github.com/workbench-soft/agent-skills ~/.agent-skills
~/.agent-skills/install.sh --lang English
```

It needs `git` and a POSIX shell, and a Mac comes with both.

### Take only one skill

For manual installation, the user MAY copy the whole `skills/<name>` folder
into their agent's skills folder, such as `~/.claude/skills/`. Keep its
references and scripts with `SKILL.md`.

The user MUST read that skill's instructions and copy every required skill,
including their dependencies. For example, `review` requires both
`writing-style` and `reviewer`. For workflows that use several skills, the
full local installer is the simpler option.

### ChatGPT, Claude Desktop and other sessions

An account-enabled skill or project instruction MUST tell cloud agents where
the workspace rules live. Local installation alone MUST NOT count as cloud setup.
The [loading map](docs/agent-context.md) names each supported entry point.

- **Find rules** agents MUST read applicable workspace conventions and repository
  instructions before editing. A repository's `CLAUDE.md` SHOULD import `AGENTS.md`.
- **Find skills** agents SHOULD use the native skill list. Remote sessions MAY
  read [skills/index.json](skills/index.json), then fetch only matching skill bodies.
- **Stay current** after a metadata edit, the agent MUST run `mise run skill-catalog`.
  CI MUST reject an index that differs from its source descriptions.

### Install only instructions and skills

For an existing clone, `install.sh --context-only --lang English` MAY install
discovery without hooks, permission rules or MCP changes. Windows callers MAY
use `install.ps1 -ContextOnly -Lang English` with Git Bash already installed.
Removal MUST use the same option with `--uninstall --yes` or `-Uninstall -Yes`.

To pick up new or removed skills after updating that clone, context-only users
MUST rerun the installer in the same mode. This mode does not install the Git
relink hooks described below. From the existing clone, the user MAY run:

```sh
git pull --ff-only
./install.sh --context-only
```

On Windows, from the same clone in PowerShell, the user MAY run:

```powershell
git pull --ff-only
powershell -ExecutionPolicy Bypass -File .\install.ps1 -ContextOnly
```

The rerun keeps the last review language unless `--lang` or `-Lang` is supplied.
Users SHOULD keep the context-only flag on later reruns to avoid adding hooks,
permission rules or MCP copies.

### What it does

The installer MUST keep one source folder and link supported local agents to it.
Shared rules MUST get entry points in Claude Code, Codex and Kimi Code when
their config folders exist. OpenCode MUST get its own entry point when its
config folder exists or `opencode` is on PATH.

OpenCode MUST use `${XDG_CONFIG_HOME:-$HOME/.config}/opencode/AGENTS.md` for that
entry point. VS Code MUST get the files in its prompts folder. On Windows,
VS Code MUST use `%APPDATA%\Code\User\prompts`. Existing user lines MUST stay.
Codex's instructions MUST use `CODEX_HOME` when set, or the user home's `.codex` directory otherwise.
Each entry point MUST refer to these shared files:

- **`writing-style.instructions.md`** the short version of `writing-style`,
  so each answer follows it before the skill loads. The writer MUST link each
  pull request mention to its GitHub page.
- **`workflow.instructions.md`** how each change gets planned, shipped and
  reported. [Workflow rules](#workflow-rules) below sums them up.
- **`code.instructions.md`** the rules for code and agent docs: a key word in
  each rule, the newest stable tools, less code, the languages to write in.
  Agents MUST also use its scope discovery and selective skill loading rules.

- **Progress bars** Claude Code gets the `progress` mod: a long turn posts
  text bars each minute for the script, the step and the whole task, and a
  Progress pane keeps the last report. Restart Claude Code after the install.
- **Spoken turn end** `install.ps1` on Windows and `install.sh` on a Mac
  give Claude Code, Codex and Kimi Code hooks that play a cue and say the folder, the outcome and the
  session title. The outcome comes from a marker on the last line, such as
  `!!!COMPLETED!!!`, `!!!USER STEPS!!!` or `!!!QUESTION!!!`, when your own
  rules ask the agent to write one.
- **Voice language** the phrases are in Russian by default, whatever the
  review language. `install.ps1 -VoiceLang English` switches them to English, and
  `TURN_VOICE_LANG=en ./install.sh` does it on a Mac.
- **Voice** the multilingual `de-DE-SeraphinaMultilingualNeural` reads each
  run of Russian or English apart, right after the cue.
- **What it adds for the voice** hooks in `~/.claude/settings.json`,
  `~/.codex/hooks.json` and `~/.kimi-code/config.toml`,
  `turn-voice.exe` in `~/.claude/hooks` on Windows, and `edge-tts` in your
  global mise config when mise is installed. Your global `uv` pin stays as it is. A Mac runs
  `hooks/turn-voice/turn-voice.mts` from the clone with Node and plays it
  through `afplay`.
- **What leaves the PC** `edge-tts` sends each phrase, with the folder name
  and the session title, to Microsoft's online read aloud service. Each clip
  is then cached in `%LOCALAPPDATA%\turn-voice`, or
  `~/Library/Caches/turn-voice` on a Mac. Without `edge-tts` only the cue
  plays.
- **Calls** while Zoom, Google Meet or another app holds the microphone, only
  the cue plays. The voice reads 30% faster, set with `-Rate` or `--rate`.

With Node 24 on the PATH, the installer also adds agent hooks. Your own
hooks and tables stay:

- **Time** each prompt in Claude Code, Codex and Kimi Code starts with
  `Now: yyyy-MM-dd HH:mm:ss`, so the agent knows the time.
- **Chrome only** Claude Code can't open its built-in browser, and the
  message sends it to Claude in Chrome. Remove that group from
  `~/.claude/settings.json` to keep the built-in browser.
- **Archive block** Claude Code can't archive a session. You archive each one.
- **TODO.md last** each Claude Code write to a `TODO.md` reminds the agent to
  finish the task with its tools first, and to name what stopped it. A step
  left for you goes in one script, and the line holds the command that runs it.
  A line stays only if it asks for a change. Tests, checks, waits and notes
  come out, and so does an old line like that. Lines sit under `## Code`,
  `## Setup` or `## Other`, each tagged with the skill it came from.
- **Cleanup rules** agents remove a merged worktree and its branches without
  a prompt. `~/.claude/settings.json` gets allow rules for
  `remove-merged.sh`, `git worktree remove`, `git branch -D` and
  `git push origin --delete`, and Codex gets
  `~/.codex/rules/agent-skills.rules`. The script stops on a worktree with
  work that hasn't landed. Kimi Code has no such rules.
- **New sessions** agents start a session for follow-up work without a card or
  a prompt. `~/.claude/settings.json` allows `start_session` and
  `hand_off_to_session` of the Claude desktop app.
- **MCP copy** the user MCP servers of `~/.claude.json` go to
  `~/.codex/config.toml` and `~/.kimi-code/mcp.json`. Codex asks you to
  trust its hook once, in `/hooks`.

New skills reach the agents by themselves. The installer adds git hooks to
the folder the agents link to. After a `git pull`, `merge`, `checkout` or
`rebase` there, the hooks link each new skill and drop links to removed ones.

- **Language** the hooks reuse the one you picked.
- **Your own hook** in that folder is left alone. A pull then needs an install
  rerun by hand.

Rerun it after installing a new agent, or to switch language.

`--lang`, or `-Lang` in PowerShell, sets the language your code review comes
back in. Any language works:

```sh
~/.agent-skills/install.sh --lang Russian
~/.agent-skills/install.sh --lang 日本語
```

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.agent-skills\install.ps1" -Lang Russian
```

Comments for the PR MUST stay in English, since the whole team reads them.

`review`, `create-pr`, `address-comments`, `implement-ticket` and `app-audit`
also read pull requests through `gh`. `implement-ticket` reads Jira as well,
through the `twg` CLI, or the Jira tool the agent has.

## Workflow rules

`workflow.instructions.md` loads in every session of every agent, so it holds
only the rules each job needs. Detail for one job sits in a skill, and
`tests/rules-budget.test.ts` caps the size. A private rules file of yours MAY
add to it, and its line wins.

- **Split work** every coding agent MUST load [split-work](skills/split-work/SKILL.md)
  before repository edits. Each independently safe slice MUST have its own PR
  and immediate guarded merge attempt. This MUST apply to local and cloud
  agents in any repository, including dependent stacks.
- **Plan** each feature MUST start from a committed and published spec.
  Each implementation PR MUST update stable task IDs and progress evidence.
  Local and cloud agents MUST be able to resume from the spec alone.
- **Commit quality** before every commit, agents MUST run repo-pinned formatting and lint on changed files, including explicit cloud/API attempts; unavailable checks MUST be reported as unverified.
- **Ship** `ship-change` MUST open a PR and request merge immediately without waiting
  for optional branch CI, including unavailable or pending local checks.
  Before answering, the agent MUST mark a ready draft ready and attempt the
  guarded merge. GitHub-required protections MUST stay enforced.
  Main checks and the release or deployment MUST be verified afterward.
  The agent picks a new branch itself before the first edit and doesn't ask
  you, so the app's `propose_branch` card stays away. A branch you name wins.
  `feature-queue` lets several sessions share one repo, and a broken build
  gets its own fix session. A new session starts in its repo's main checkout
  with `use_worktree: false` and makes its own worktree, so a stale app
  record of the folder can't block the start. A failed start gets that retry
  at once.
- **Do it yourself** the agent runs each step it has a tool for, with your
  yes taken as given. It presses each consent and Save on a site, and stops
  only for a login, a CAPTCHA, a secret or a payment.
- **One script for you** `person-steps` turns what is left into one script per
  task, safe to rerun, started by one line: `.ps1` on Windows, `.sh` on macOS
  and Linux.
  Each page in it comes as a full deep link with its account and app ids,
  checked to open, and each button gets its label and its place on the page.
- **Every turn** each message starts with the time, and long work shows
  progress bars each minute. The last line holds a marker such as
  `✅ !!!COMPLETED!!!`.
- **Questions last** the agent does each step that needs no answer first and
  takes the reasonable default for a choice, named in the final answer. A
  session doesn't pause halfway. The questions left come together at the end,
  as options to click.

## What you get

**`add-a11y-tests`** generates dedicated accessibility tests with the shared
codemod. Agents MUST compare the real runner's file list with complete codemod
discovery. Agents MUST review generated fixtures and run the rendered audits.
A second application MUST leave the tests unchanged.

**`writing-style`** tidies every line a person reads: chat, comments, commits,
PRs, docs, UI copy. It asks for plain words, the answer first and one idea per
sentence, with no em dash and no AI filler. It sets the layout too: bullets in
place of paragraphs, each led by its point in bold, and no block past three
lines.

**`lyrics`** writes song lyrics in any language and genre. It plans an
intricate plot with a twist planted in the first verse, keeps one metre per
part and perfect rhymes, and uses only phrases native speakers say. A word,
the title included, doesn't repeat as filler, as in "Kinetic, kinetic". It then
checks every line for language, rhyme, rhythm and plot, pass after pass,
until a pass is clean. It stops at the text and ends with a suggested Suno
style line. The audio is the job of `suno-song`.

**`review`** reads a PR, a branch or a diff. It says what the change solves,
draws the user flow and what each file does, and gives the order to read the
files in. The lenses run in parallel subagents through `reviewer`. Then comes
one table of every problem, and each problem in detail:
the line number, the input that breaks it, the fix. Each one ends with a short
comment ready to paste on the line. When posted, the comments go up with a
verdict: approve, request changes for a real blocker, or comments only.

**`create-pr`** writes the PR description and opens the PR with `gh`. The
description holds the problem, how it worked before and how it works now.
A How to review part tells a reviewer which file to open first, the order to
read the rest, and draws a map of which file calls which, in plain words. An
agent adds how it did the work: the skills it used and the code it read, with
the reason. A numbered Step by step list follows, so a reader can redo the
work by hand: the pages and repos it read, the files it used as a template,
each command in order, the files it saved and each commit. A diagram of the
user flows follows, also for a skill or a tool.
Each diagram comes as a Before and After pair, with nodes green for new, amber
for changed and red for removed. It adds what to type and expect from any new
command, and links to the designs and docs the work used. It also lists the
code reused, the packages added and the commands that generated code.

**`address-comments`** works through the open review threads on a PR. Each
thread gets the smallest commit that does what the thread agreed on. Then it
gets a reply with the SHA and one sentence on the fix. The skill pushes and
replies without asking, and updates the PR description when a fix changes
what the PR does.

**`implement-ticket`** carries a Jira ticket through the repo's checkout and
shipping rules. It MUST plan with split-work and ship each independently safe
slice in its own immediately merged PR with the ticket key. A completion status
MUST wait for all required slices and verified delivery.

**`specs`** keeps one canonical spec per feature. The agent MUST publish the
plan before implementation. Each task MUST have an ID and acceptance
criteria. Each implementation PR MUST update the checklist and evidence.
A new agent MUST be able to resume from the spec without chat history.
An organization specification register MUST track each changed spec when
applicable. A narrow fix MAY skip a new spec but MUST correct affected existing specs.

**`one-pager`** writes a spec, a design doc or a write-up in 2 passes. The
full text comes first, with every fact and decision. Then a one-pager on top
sums it up in one screen, with no fact of its own.

**`mise`** runs each command through mise, so tools come at the versions the
repo pins. A mise task runs with `mise run`, any other command with
`mise x --`. A new tool goes in `mise.toml` with `mise use`, in place of
`brew`, `winget` or `npm i -g`.

**`translations`** keeps each string a person sees in every language the app
ships, in the same change. It picks the i18n tool for the stack, matches the
tone of each catalog and maps English errors from native code to translated
keys. A test keeps the catalogs on the same keys.

**`visible-work`** makes each step of an app show on screen while it runs,
from the tap or the voice command to the result. A wait names what it waits
for, a failure says so in words, and an action the person asked for finishes
without a second tap.

**`reviewer`** is the core that `review` and `app-audit` share. It picks the
lenses, starts one subagent per lens on the strongest model and checks each
finding before it goes on:

- **Lenses** bugs, security, architecture, maintainability, speed, state,
  UX, reliability, platform and agent instructions.
- **Web pages** speed, UX and security add the Lighthouse based skills of
  `addyosmani/web-quality-skills` and measure the build with Lighthouse.
- **PR size** a change stays small and stands on its own, with a split plan
  past 400 lines.
- **Libraries** hand-written code gives way to the platform or a free,
  maintained library.
- **Domains** legal, SEO and other fields run on an installed skill, or on
  the best match from skills.sh, read before use.

**`app-audit`** checks a whole app in one go, without questions. Through
`reviewer`, agents run in parallel, one per angle, each in its own worktree:

- **Code** bugs, simplicity and tests, architecture and data formats.
- **Safety** security and privacy, dependencies and CI.
- **The person** speed, UX and accessibility, reliability offline.
- **Mobile** the platform and its store.

Each agent proves its findings and fixes the safe ones. The main agent
MUST ship each independently safe fix through its own PR as reports arrive.
It MUST request merge immediately and verify main checks and delivery.
Other findings and optional reviews MUST NOT delay a ready fix.

**`git-worktrees`** puts isolated work in its own folder, and your
checkout stays as it is. It copies the ignored files the app needs, such as
`.env` and certificates, installs the dependencies and runs the app on a port
of its own. Agents there set work aside in a WIP commit, since the stash is
shared by every worktree. When the PR merges, it moves the folder to a trash folder in a
second and deletes it in the background. The branch goes too, local and
remote, and so do other merged worktrees. `implement-ticket` uses it when the
repo's rules call for isolation, and `app-audit` and `review` rely on it.

**`javascript`** keeps JS and TS code fast and safe. Independent calls run
together, request data stays out of shared module state, and lookups go
through a `Map`. Heavy imports load when the user opens the feature. Micro
rewrites a modern engine already does are left alone. The rules come from
Vercel's
[`react-best-practices`](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices)
(MIT), minus the React and Next.js parts.

**`architecture`** lays out an app, a monorepo or a web platform. It picks the
smallest shape the teams need: one app, packages in a monorepo, or micro
frontends behind a shell and edge workers. Packages sit in layers that import
downward, and each piece of shared page state has one owning package. Each
rule turns into a generator, a lint rule or a CI check. The design goes in
`docs/architecture.md`, with diagrams and a decision for each choice: the
pick, the trade-off and why each rival lost. The techniques
come from a production Nx monorepo of micro frontends. The workspace setup
itself goes to `monorepo`.

**`monorepo`** sets up one repo for the web apps, the mobile apps and the
backend. It picks the task runner and keeps one native workspace per language:
pnpm, Gradle, Swift packages, `go.work`, uv. Every tool version gets pinned in
`mise.toml`, and one API schema gives each platform a generated client. Expo
or native mobile, Docker images for services and CI with affected runs, a
remote cache and a deploy per app come with it. Old repos move in with their
history.

**`reset-history`** wipes a repo's git history and leaves one fresh initial
commit with the same files. It saves a bundle of the old history outside the
repo first, then asks once before the push.

- **Same files** the new commit takes the tree of the default branch, and the
  agent checks the two match.
- **Safe push** a force push with a lease, so a commit pushed in the meantime
  stops it. A branch rule lifted for the push goes back right after.
- **Clean up** old branches, tags and local objects go on your yes.
- **Leftovers** other clones, forks, secrets to rotate and what GitHub keeps
  go in `TODO.md`.

**`seo-setup`** gets a site found in search. It finds where the domain lives,
Cloudflare first. It audits the live site for tags, sitemap, structured data
and the pages ad review asks for, and fixes the gaps in code. Then it goes
through Cloudflare Web Analytics, Google Search Console and Bing in the
browser, and plans the content.

**`ads-setup`** adds AdSense to the site and AdMob to an Android app. An app
site first gets a home page with 300 words of visible text and 5 content
pages, since a reviewer who sees a map or a button refuses the account. Debug
builds get test ads, the consent message goes live, and the Play Console ads
and data safety pages get filled in. A Trusted Web Activity app hides
AdSense, because the policy bans it inside apps. The developer's own phone
sees no ads in any build, and a switch in the app shows them again.

**`play-release`** brings an Android app to Google Play internal testing. It
finds or makes the upload key outside the repo and builds a signed bundle.
Then it creates the app in Play Console, rolls it out to testers and hands
back the join link. A site with no app MAY turn into one through Bubblewrap.

**`app-update`** lets an app installed outside a store update itself from
GitHub releases. It offers a newer version on each start and each return from
another app until it is installed, with both versions and a mobile data
warning. A Check for updates button says
when it is checking and what it found. The download shows percent, MB, a bar
and a cancel cross in the header. A notification says when the update is
ready.

**`launch`** runs `seo-setup`, `ads-setup` and `play-release` in order and asks
the shared questions once. It ends with one table: each service, its state,
the next step.

**`marketing`** finds the first users for someone new to marketing. It starts on a $0
budget and asks for the real one at the end, then shows what that money buys and what the next tier
adds. It writes the message and a launch calendar, and readies the site for
visitors. It registers on Reddit, Hacker News and the forums that fit, posts,
answers comments and writes to journalists. The plan goes in
`docs/marketing.md`, where the next run picks up the calendar.

**`domain-check`** finds a free name for a business, an app or a site. It
suggests names for the topic and checks them in batches with a Python script:
`.com`, `.com.au` and `.au`, the Australian Business Register and the IP
Australia trade marks. The answer is a table of free, risky and taken names,
and the picks with the reason for each. It needs no API keys.

**`legal-check`** lists the legal risks of an app before it ships. A Node
script reads the dependency licenses, the SDKs that send data, the sensitive
Android permissions and the legal pages the repo lacks. The agent then checks
the name, the store and ad policies and whether the feature is lawful in each
market. Each risk lands in `docs/legal-risks.md` with its proof, severity and
fix. The safe fixes ship in a PR, and the rest go to `TODO.md`.

**`font-release`** builds fonts from lettering and checks the buyer archive.
It covers seller registration and verifies each published listing.

**`icon-styles`** draws 10 icons for the app in the repo, each in its own
style. It reads the repo first and picks the styles that fit, such as neon for
a hacker tool. A picker in the chat shows all 10 at 16 to 96 px. You click
one and press Use, or ask for a redo with a comment. An agent without chat
widgets serves the same picker as a local page. A Python script then writes
the PNG sizes, the Windows
`.ico` and the Android, iOS and PWA sets through `resvg`. All 10 drafts stay
in the repo under `design/icons/<date>/`. The pick also shows beside the app
name in the header and on the home page, and right after the merge
`store-media` puts it in Google Play, AdMob and AdSense.

**`demo-media`** takes screenshots and short videos of the app for the
README. It writes made-up demo data that looks like real use, runs the app on
the web, the desktop, an emulator or a phone over adb, and records each flow.
It checks every frame for real people, faces, emails and tokens. The files go
in `docs/screenshots/`, with a GIF for each video, and the README shows them.

**`store-media`** puts those shots, the video and the icon in each place the
app shows. It uploads the Play listing graphics with you logged in, links the
promo video, checks AdMob and AdSense, and swaps the icon on the site, the
GitHub preview and each installer. It sends the listing for review itself.

**`e2e-walk`** tests the newest release by hand, the way a user would. It
installs the APK on an emulator or the phone over adb, opens the web build or
runs the desktop installer, then walks each main flow and checks each screen.
It reads each label before a tap and skips each control that deletes, resets,
signs out or sends, in all 9 app languages. Bugs go to `TODO.md`, and the flow
list stays in `e2e/flows.json` for the next run.

**`voice-test`** plays the Microsoft neural voices of `edge-tts` one after
another. Each says its number and name, then an English line, a Russian line,
a line that mixes both, and the same mix joined from chunks the way
`turn-voice` builds it. You note the numbers you like and pick a voice for
`turn-voice` or an app.

On Windows, double click `skills/voice-test/scripts/voice-test.cmd`. A page
opens in its own Edge window, with no tabs and no console windows. Pick the
line, women, men or children and the languages, then tick the voices in the
dropdown. It holds a checkbox tree: a group's box ticks or unticks all its
voices, and a group with part of them on shows a half tick. A search box and
All and None sit on top. Play starts them, the page
shows the voice that speaks, and Stop ends it. The page keeps your choices
for the next time. A desktop shortcut can point to the copy in
`~/.agents/skills/voice-test/scripts`.

Elsewhere, run `mise x -- node server.ts` in `skills/voice-test/ui`. It opens
the page in the default browser. `server.ts` is a Node 24 server with no
packages. It serves `index.html` and `app.ts`, which loads the Web Awesome
tree from jsDelivr, runs `voice_test.py` for the
list and the playback, and quits a few seconds after the page closes.

The same choices work from the terminal:

```bash
mise x -- python skills/voice-test/scripts/voice_test.py --line chunks --group female,child
```

| Flag                         | What it does                                        |
| ---------------------------- | --------------------------------------------------- |
| `--line en\|ru\|mix\|chunks` | each voice says only that line                      |
| `--group female,male,child`  | only those groups. A child voice is a `Cartoon` one |
| `--pitch -10`                | each voice 10 Hz lower, or higher with a plus       |
| `--voice Ava,Emma`           | only voices whose name holds a word                 |
| `--lang en,ru`               | those locales, plus the multilingual voices         |
| `--start 12 --count 5`       | resume at a number, stop after a few                |

The clips stay in `%LOCALAPPDATA%\voice-test`, so a second run plays without
the network. It needs `edge-tts` on `PATH`, and Node 24 for the page.

**`reddit-comments`** finds Reddit threads your repo can answer and gets the
reply as far as the Comment button. It reads the hot threads through the
Reddit MCP server, keeps the ones where a question matches a practice in the
repo, and writes a short comment in a human voice for each. A Playwright
script then opens each thread in Chrome and types the draft into the comment
box. You read it and press Comment.

**`rewrite-repo`** reworks a repo so each file reads new and the app behaves
the same. It records the tests and the output first, moves the files into a
new layout, renames functions after what they do and moves the code to modern
syntax. It MUST ship through a checked PR and preserve history. A separate
explicit request MAY start `reset-history` with its backup and approval steps.

**`ship-change`** takes a change from the first edit through delivery. It MUST
use an isolated branch and PR. Applicable checks MUST pass on the latest head
and required reviews MUST stay enforced. After merging it verifies main checks
and the real release or deployment. Failed checks MUST get a fix before work
is called complete.

**`feature-queue`** lets 10 sessions work on one repo without merge
conflicts. Each session writes the files it plans to edit to a board in
`~/.agents/queue/`, and waits its turn when another session holds one.

**`mcp-setup`** adds an MCP server to Claude Code and Claude Desktop and
copies it to Codex and Kimi. It counts the server added only once a real
tool call returns data.

**`guide-on-site`** does a task in a console or a form in your Chrome,
without asking first. It clicks to the exact screen, fills the fields it
knows, and presses each consent, permission and Save button. It stops only
at a login, a CAPTCHA, a secret or a payment, then finishes and checks the
result. A step it can't reach goes in one script, `scripts/person-steps/<task>.ps1`,
and you get one PowerShell line that runs it. A tab where you act gets a
title such as `>>> Claude Code: sign in as account-02 <<<`, so Ctrl+Shift+A
finds it among all your tabs.

**`person-steps`** hands you the steps only you can take, such as a login or a
payment, as one script. You run one line. The script does the rest, opens each
page at its exact link and skips steps already done.

**`hung-process`** frees a stuck run on Windows: a command silent for 5
minutes, a busy port, a file lock. It stops only the dev tools of its own
worktree, or the one holding the port, and reruns the step.

These skills open dashboards in the agent's browser and ask you to log in
there. They don't type passwords or card details. Each leaves `TODO.md` in the
repo with the tasks still yours and the dates to check back.

`review`, `create-pr`, `address-comments`, `implement-ticket` and `app-audit`
load `writing-style` first, so their writing matches.

## What a review looks like

The review opens with a table, so the whole verdict fits on one screen:

| #   | Severity   | Where             | What                                                  |
| --- | ---------- | ----------------- | ----------------------------------------------------- |
| 1   | Blocker    | `SaveName.tsx:42` | the typed name is lost when the save is slow          |
| 2   | Should fix | `profile.ts:88`   | the save error is swallowed, so the page stays silent |
| 3   | Nit        | `SaveName.tsx:20` | no code reads the `isLoading` flag                    |

<details>
<summary>One finding out of that table</summary>

### 1. Blocker: the typed name is lost when the server is slow

[src/features/profile/SaveName.tsx:42](src/features/profile/SaveName.tsx#L42) · [on GitHub](https://github.com/acme/shop/blob/9f2c1ab/src/features/profile/SaveName.tsx#L42)

**The name field clears before the server answers, so a failed save loses what
the person typed. Clear it after the answer.**

- **Who hits it** a person opens Settings, types a new name and presses Save.
  No other path reaches this code.
- **Now** line 42 empties the field, then waits for the server:
  `setName(""); await saveName(name);`
- **Comes out** the server answers two seconds later, or fails. The field is
  already empty, so the typed name is neither on screen nor on the server, and
  no message appears. Walked the code with that input.
- **Costs** the person thinks it saved, leaves the page and loses the data. On a
  slow network this is every second try.

Fix, clear the field after the confirmation and leave the text alone on error:

```tsx
const saved = await saveName(name);
if (saved.ok) setName("");
```

**Comment on** line 42, added in this PR, the green side of the diff.

```markdown
this clears the input before saveName comes back - if the save fails the typed
name is gone. can we clear it after the call resolves ok?
```

</details>

The part above the table holds three bullets on what the change solves, two
mermaid diagrams and the reading order. One diagram shows the user flow, the
other what each file does. Each comes with a mermaid.live link, for chats that
show it as code. Below the table come the findings, then a comment ready to
paste on the PR.

## Use it

Ask in plain words:

- "review this" and a PR link
- "open a PR for this branch"
- "do PROJ-123"
- "write a spec for photo upload"
- "write a one-pager for this design"
- "translate the new buttons"
- "clean up the worktrees"
- "install jq through mise"
- "audit the app and fix what you can"
- "why is this page slow"
- "where does this package go" or "split it into micro frontends"
- "set up a monorepo for the web app, the mobile app and the API"
- "reset the history and make a fresh initial commit"
- "address the comments on this PR"
- "rewrite this so it sounds human"
- "set up SEO for this site"
- "add AdSense and AdMob"
- "put the app on Google Play internal testing"
- "launch the site and the app"
- "do the marketing, I can spend $100 a year"
- "suggest a name for a dog grooming van and check the domains"
- "take screenshots and a demo video for the README"
- "upload the screenshots to Google Play and change the icon everywhere"

## Change the language later

Rerun the install with another `--lang` or `-Lang`. A rerun without it keeps
the last language. Each skill keeps a copy in its `LANGUAGE.md`, and the next
install or pull writes them all again, so an edit by hand goes away.

## Remove them

```sh
~/.agent-skills/install.sh --uninstall
```

On Windows, in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.agent-skills\install.ps1" -Uninstall
```

It lists the folders it will clear and asks before it deletes. On a yes the
agent hooks and the MCP copies go too. Your own notes
in `CLAUDE.md` and `AGENTS.md` stay, and only the installer's block goes.
`--yes` MAY be added to skip the question.

## Editing the skills

[AGENTS.md](AGENTS.md) sets the rules for each `.md` file here: the prose
budget under `skills/`, when a line earns a `MUST`, and what stays verbatim.
Run the checks CI runs. `test` covers the budget, every skill's frontmatter,
links and banned words, the unit tests and an install in a temporary home:

```sh
mise run lint
mise run test
```

## Releases

Release starts once the `check` run of a push to `main` passes. A failed
`check` starts no release. The workflow MUST skip publication when changes
since the last tag affect only Markdown and docs. To find the latest
instructions, users MAY read the [main branch](https://github.com/workbench-soft/agent-skills/tree/main)
without waiting for a new tag. Existing installations can be refreshed using
the install instructions above.

When publication is needed, Release tags the commit with the date, such as
`v2026.10.30.1`, and publishes it on the
[Releases page](https://github.com/workbench-soft/agent-skills/releases). Its
notes list the commits since the release before. The release carries no
files, so the install above stays the same.

## Licence

MIT.
