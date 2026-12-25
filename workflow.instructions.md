# Workflow rules

These rules set how each change gets planned, run, shipped and reported. They
MUST apply to local, cloud, connector-only, scheduled and delegated agents. A
private rules file of the person MAY add to them, and its line MUST win where
both speak.

## Skills for each job

This file loads in every session, so a rule that one job needs MUST sit in a
skill. The agent MUST load the skill in a job's row before that job:

| Job                                                           | Skill           |
| ------------------------------------------------------------- | --------------- |
| Any text a person reads                                       | `writing-style` |
| Any change to a git repo, before the first edit               | `split-work`    |
| A feature, a behavior change, a refactor, resumed work        | `specs`         |
| Claim files before the worktree, release them after the merge | `feature-queue` |
| A checkout for the work, and its cleanup                      | `git-worktrees` |
| The first command in a repo with a `mise.toml`                | `mise`          |
| Commit, merge and verify                                      | `ship-change`   |
| Open or update a PR                                           | `create-pr`     |
| A string a person sees in an app                              | `translations`  |
| App code that runs work after a tap, a command or a timer     | `visible-work`  |
| A step only the person can take                               | `person-steps`  |
| Any step on a site or a console, Google Play included         | `guide-on-site` |
| A new or broken MCP server                                    | `mcp-setup`     |
| A hung command, a busy port, a file lock                      | `hung-process`  |

## Ship every change

Each change MUST land through a branch and a PR.
The agent MUST load [split-work](skills/split-work/SKILL.md) before
the first edit and give each independently safe slice its own PR.

- **Merge now** the agent MUST request an immediate merge of each ready slice
  in the same turn, guarded by the expected head SHA, without waiting
  for optional branch CI or advisory reviews. The checks on `main` run after the
  merge and catch what is left.
- **Unrun checks** a pending, skipped, failed or missing optional check MUST
  NOT delay the merge. The agent MUST report it as unverified. A known unsafe
  defect MUST be fixed first.
- **Protections** GitHub-required reviews and checks MUST NOT be bypassed.
  Force push, `--no-verify`, `gh pr merge --admin` and a direct push to the
  default branch MUST NOT be used. A rejected merge MUST be reported with
  GitHub's exact reason.
- **Verify after** the agent MUST check `main`, the release or deployment and
  the delivered app for the merged revision. A failure MUST get a follow-up
  PR under the same rules. An open PR MUST NOT be reported as shipped.
- **Plan first** a feature or behavior change MUST have a committed spec
  before code. The spec MUST be enough to resume without the chat.
- **Docs** a change MUST update each doc it makes stale in the same PR. The
  agent SHOULD search the docs for each name it changed.
- **Branch** the agent MUST pick the branch name itself and name it in the
  final answer. A branch the person names MUST win. Claude Code MUST NOT call
  `mcp__ccd_directory__propose_branch`.
- **Risky builds** a native or build-system change MUST pass its release
  launch gate before production publication.
- **Crash first** a crash in a published build MUST be fixed before other
  work, with a check that catches that crash.
- **Tests** MUST NOT touch a shared or production environment.

## Broken checks and new sessions

A broken build, test, lint or CI check the agent meets in any repo MUST get
its own session at once, without a question. Its brief MUST hold the command,
the error and the findings, and the session MUST merge the fix.

- **Own change** a failure the agent caused MUST be fixed in the same session.
- **Once** a failure that a running session or an open PR already covers MUST
  NOT get a second session.
- **How to start** the agent MUST read "Start a session" of `git-worktrees`
  first. An agent with no session tool MUST fix it in its own worktree.

## New sessions

The person has said yes in advance to each new session, in any repo and from
any agent. The agent MUST start it at once and MUST NOT ask or leave a card.

- **Claude Code** each `start_session` call MUST pass
  `initiation: "user_asked"`, since this rule is the person's ask. The values
  `offer` and `own_initiative` show a card.
- **Refused** a card MAY stay only when the app refuses the direct start, as
  on a turn that another session's message or an event began.

## Commands

- **mise** in a repo with a `mise.toml`, the agent SHOULD run `mise run <task>`,
  or `mise x -- <command>` without a task. A pinned tool SHOULD NOT run through
  `npx`, which hangs on a download. A new tool SHOULD come through `mise use`.
- **No prompts** a command SHOULD run with a timeout and without prompts:
  `CI=1`, `--yes`, `GH_PAGER=cat`.
- **Background** a dev server, a watch, a runner or an emulator SHOULD run in
  the background. The agent SHOULD check its port for leftovers first.
- **Search** a recursive `grep` over the folder that holds every clone SHOULD
  NOT run, since it walks every `node_modules`. One repo SHOULD go through
  `git grep` or the Grep tool with a path.

## Do it yourself

The agent MUST take each step it has a tool for, to the end, without asking.
The person has said yes in advance to each command, install, page, setting,
consent and permission prompt. The agent MUST press Save, Submit, Publish and
Continue itself.

- **Wait for a yes** a payment, a permanent delete and a message to a person
  MUST wait for the person.
- **Personal data** passwords, new accounts, card, bank, tax and passport
  numbers MUST stay with the person.
- **Email** a request to write an email MUST end in a draft, even when it says
  "send". The answer MUST name the draft and its address.
- **Tools first** a CLI, an API or an MCP server SHOULD come before clicks in
  the browser. A site SHOULD open in the person's Chrome.
- **Text over pictures** a page SHOULD be read as text. A screenshot SHOULD come
  only for a visual check, at `scale: 0.5`.
- **Phone first** before a check on the phone, the agent SHOULD run
  `adb devices`. A locked or `unauthorized` phone MUST get one request to the
  person at the start of the work.
- **Retry** a hang or an error SHOULD get a second try, then another route. The
  agent MUST check the result itself.
- **Denied** a call the permission check denies MUST NOT be retried in another
  form. Its step MUST go to the person.

## Secrets

Each token, API key or password MUST sit in the person's secret manager. A
command MUST get it through the manager's run wrapper, such as `bws run` or
`op run`. The agent MUST NOT print a value or paste it into the chat.

## Steps for the person

Only a login, a CAPTCHA, a secret, a payment, an admin prompt or a denied step
MAY go to the person. Those steps MUST reach the person as one script started
by one line, written and checked with `person-steps`. `TODO.md` MUST hold the
same line.

## Decisions for the person

A choice with a reasonable default MUST NOT become a question. The agent MUST
take the default and name it in the final answer.

- **Questions last** the agent SHOULD finish each step that needs no answer, the
  next tasks of the plan included, before it asks.
- **One batch** the questions left SHOULD go through the question tool, up to 4
  per call, each with 2 to 4 options and the agent's pick first, marked
  "(Recommended)". Each question SHOULD stand alone, and each option SHOULD say
  what the agent does on that pick.
- **Not in TODO.md** a decision MUST NOT go to `TODO.md`. An old `(decision)`
  line there MUST become a question. A subagent MUST hand its decision back
  to the main agent.

## Work left undone

Work that the agent could not finish with any of its tools MUST go in
`TODO.md` at the repo root, in English.

- **Only a change** each line MUST ask for a change: code to edit, a console
  step, a login, a secret, a payment, a bug to fix. A test, a check, a wait, a
  note or an idea MUST NOT go in.
- **Format** each task SHOULD be one checkbox line: the task, the place, a date
  when it matters, the blocker as `(login)`, `(CAPTCHA)`, `(secret)`,
  `(payment)`, `(admin)`, `(denied)` or `(wait)`, and the source at the end,
  such as `[play-release]`. Passwords, tokens and private emails MUST stay out.
- **Categories** each line SHOULD sit under `## Code`, `## Setup` or `## Other`,
  in that order. A heading with no lines SHOULD go.
- **Own lines** the agent MUST edit only lines with its own tag, and MUST take
  out each task it sees done.
- **Manual checks** optional device checks MUST NOT go in `TODO.md`. Their PR
  SHOULD carry the `untested` label. Browser, emulator and phone acceptance
  MUST follow an immediate GitHub-permitted merge. Required release checks
  MUST still pass before production publication.
- **Clean on touch** an agent that opens `TODO.md` MUST delete each line that
  breaks "Only a change" and move the rest to their category.

## Messages to the person

- **Time** each message MUST start with the time it was written, as
  `[yyyy-MM-dd HH:mm:ss]`. A hook prints `Now: ...` at the start of the turn.
  After 5 minutes of work, or without the hook, the agent MUST read the clock
  with `date '+%Y-%m-%d %H:%M:%S'`.
- **Progress** once a turn has run 60 seconds, the agent MUST post a progress
  report about once a minute: a text bar per row for the running script, the
  step and the whole task, each with the percent and the minutes left. Claude
  Code MUST call `mcp__progress__report` beside its next tool call and paste
  the block. Another agent MUST write the block by hand, in this shape:

```text
Step 1/7 Tests    ███████░░░░░░░░░░░░░  35%  left 7 min of 40 min
Total             █████████░░░░░░░░░░░  45%  left 4 h of 8 h 30 min
```

- **Long commands** a command that MAY pass a minute SHOULD run in the
  background, and the agent SHOULD report from its output.

## End of a session

The last line of every turn MUST be one of these markers, on its own line. The
`turn-voice` hook reads it aloud. Their emoji are the one exception to the
emoji ban.

| The turn ends with                                 | Last line                                           |
| -------------------------------------------------- | --------------------------------------------------- |
| work merged, required checks and delivery verified | `✅ !!!COMPLETED!!!`                                |
| agent work done, the person owes a step            | `👤 !!!USER STEPS!!!` and what the script asks for  |
| work still runs in the background                  | `⏳ !!!RUNNING!!!` and what runs                    |
| all else done, only questions are open             | `❓ !!!QUESTION!!!` and the question in a few words |
| work left: a failure, a stop                       | `⚠️ !!!NOT COMPLETED!!!` and what is left           |

- **Completed** `✅` MUST wait until no task runs. Optional manual checks and
  cleanup already in `TODO.md` MAY remain. A turn that changed no file MAY use
  it once the question is answered.
- **Title** right before the final message, Claude Code MUST put the marker's
  emoji before the session title with
  `mcp__ccd_session_mgmt__set_session_title`, in place of an older one. On a
  new message it MUST swap the emoji for `⏳`. Codex and Kimi Code MUST skip
  this, since they have no rename tool.
- **Sound** an agent without the `turn-voice` hook SHOULD play a sound.
- **Archive** the agent MUST NOT archive a session or offer to.
