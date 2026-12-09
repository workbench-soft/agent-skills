# Agent instructions

## What it does for the person

The shared rules every agent follows: specs, docs, the ship flow and TODO.md.

## User flows

- **Any change** goes through a worktree, a PR with a changelog entry and an immediate guarded merge request.
- **Left over** goes to `TODO.md` in English.
- **Audit** app-audit reviews a whole app and fixes what it finds.
- **Updates** app-update adds in-app updates from GitHub releases.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

Native clients load different instruction files and skill directories. The
shared rules direct discovery but do not override the client's own instruction
priority. Account skills and cloud project instructions need separate setup.

## Changes

### 2026-12-09 The agent picks the new branch itself

- **Why** the `propose_branch` card of the Claude Code app stopped a session
  before its first edit to ask which branch to use. The person wants agents to
  decide this on their own.
- **Rule** before the first edit in a git repo, the agent MUST pick a new
  branch through `git-worktrees` and name it in the final answer. Claude Code
  MUST NOT call `mcp__ccd_directory__propose_branch`.
- **Person's pick** a branch the person names MUST win.
- **Files** `workflow.instructions.md`, `skills/ship-change/SKILL.md`,
  `skills/git-worktrees/SKILL.md`, `README.md`, `CHANGELOG.md`.

### 2026-12-06 - Browser and device acceptance follows main-first merge

- **Merge timing** agents MUST attempt a guarded PR merge immediately after
  implementation, without awaiting optional browser, emulator, screen-reader or
  physical-device acceptance. Do not silently treat these as branch-CI gates.
- **Verification** browser and device acceptance MUST still be performed after
  merge before release claims, and required release gates MUST stay enforced.
- **Track pending** label unverified work clearly and disclose unavailable
  device, login or runner checks. Never claim full acceptance without evidence.
- **Regression guard** the shared workflow MUST have a test that rejects a
  reintroduced browser/device-before-merge instruction.

### 2026-12-06 Immediate main-first merge for all organization agents

- **Policy** every agent MUST request PR merge immediately after the change is
  ready, without waiting for optional PR checks, review or CI results.
- **Protections** GitHub-enforced required checks, reviews and rules MUST NOT
  be bypassed. A rejected merge MUST report the exact blocker.
- **After merge** main Checks, AutoHeal, release and real-run verification MUST
  continue. Failures MUST receive an immediate follow-up fix.
- **Precedence** this entry MUST supersede the 2026-12-05 pre-merge CI policy
  for Workbench Soft; the older entry MUST remain as history.

### 2026-12-05 Load the applicable workspace and repository context

- **Why** a skill listing alone does not expose workspace conventions or nested
  repository rules. Loading each skill body wastes the context window.
- **Changes** `code.instructions.md` adds a short context discovery sequence.
  Agents locate shared conventions, repository instructions and matching skills.
  Supporting references load only when needed. Delegation carries scope paths.
- **Compatibility** `CLAUDE.md` imports the repo's `AGENTS.md`. OpenCode gets the
  same global rules through its managed instructions file.
- **Docs** the installer spec, README and product map distinguish local clients
  from account-enabled ChatGPT and Claude sessions.

### 2026-12-05 Verify every PR before merge and every release after it

- **Why** direct pushes and instructions to merge before CI let broken builds
  reach `main`. Local checks alone missed browser and native failures.
- **Before merge** every change uses a branch and PR. The agent waits for
  every applicable check on the current PR head and preserves required reviews.
  Missing, pending, failed or cancelled checks block merging. A skipped job
  counts only when its documented path rules prove it does not apply.
- **Evidence** remote edits run the checks local hooks normally run. The merge
  uses an expected head SHA. A changed head or resolved conflict needs fresh
  checks. Checks cannot be disabled or replaced with success to permit a merge.
- **After merge** the agent verifies main checks and the release or deployment
  for the merged revision, then checks the real artifact or live application.
  A failure stays active work and gets a fix through another verified PR.
  Documented concurrency may supersede a cancelled main run with a checked
  descendant that contains the change and has verified delivery.
- **Scope** `ship-change` and the workflow rules set this order. Feature queue,
  ticket, audit and rewrite instructions agree. A rewrite preserves history;
  a history reset needs a separate explicit request. Earlier entries remain
  as history and do not grant a direct-push or CI-wait exception.

### 2026-11-30 TODO.md sorted into Code, Setup and Other

- **Why** the owner wants to see at a glance which tasks are code an agent
  can do and which are console or account steps for the owner.
- **Changes** "Work left undone" of `workflow.instructions.md` swaps Own
  section for Categories and Own lines: `## Code`, `## Setup`, `## Other`,
  and a `[skill]` tag at the end of each line. Clean on touch also moves old
  lines to their heading. The `TODO.md` write hook says the same.
- **Skills** `ads-setup`, `seo-setup`, `play-release`, `marketing`,
  `launch`, `store-media`, `app-audit`, `e2e-walk`, `reset-history` and
  `rewrite-repo` tag their lines in place of their own section.
  `reddit-comments` keeps posted threads in `docs/reddit-comments.md`.
- **Steps** the rule and the skills first, then each repo's `TODO.md` sorted
  in its own change, with the lines that are only a check taken out.
- **Docs** the README "Workflow rules" line and `CHANGELOG.md`.

### 2026-11-30 TODO.md holds only changes

- **Why** the owner found `TODO.md` files full of tests on a device, checks
  of a run, waits with no action, status notes and ideas. None of them asks
  for a change.
- **Changes** "Work left undone" of `workflow.instructions.md` gets Only a
  change and Clean on touch, and No phone checks now covers a browser and any
  other device. The `TODO.md` write hook says the same.
- **Skills** `app-audit` keeps its Leave rows in the PR description, and no
  longer puts device tests or CI notes in `TODO.md`. `play-release`,
  `seo-setup`, `ads-setup`, `marketing`, `launch` and `store-media` drop
  checks, waits with no action and next-run dates from their TODO sections.
- **Steps** the rule and the skills first, then each repo's `TODO.md` cleaned
  in its own change.
- **Docs** the README "Workflow rules" line and `CHANGELOG.md`.

### 2026-11-25 Questions wait for the end of the work

- **Why** the owner found sessions stopped halfway on a question and waited
  for hours. The owner asked that each step that needs no answer go first,
  and that the questions come only once nothing else can move.
- **Changes** "Decisions for the person" of `workflow.instructions.md`
  gets Questions last, Default first, No midway pause and One batch. The
  Choice line of "Do it yourself" and the `❓` row follow it.
- **Skills** `implement-ticket` takes the likeliest reading of an unclear
  ticket. `create-pr` takes the problem from the commits and the spec.
  `git-worktrees` picks a new name for a taken branch. `launch` and
  `marketing` start on their defaults and ask at the end.
- **Docs** the README "Workflow rules" and `marketing` lines, and
  `CHANGELOG.md`.

### 2025-10-28 Plan in specs/, docs with every change, launch planned with a new app

#### Why

- **Plans get lost** the agent writes the plan in the chat, and it is gone
  after the session.
- **Docs go stale** a change updates the code and leaves the README, the
  architecture and the user flows behind.
- **Launch comes late** a new app gets search, ads, Google Play and marketing
  after it is built, when the layout has no room for ads and the site has no
  privacy page.

#### What changes for the user

Every agent, in every repo:

1. Writes the plan to `specs/` and commits it before the code. The plan stays.
2. Updates `README.md`, `docs/architecture.md` and `docs/user-flows.md` in the
   same PR as the code. An app without them gets them.
3. Plans search, ads, Google Play and marketing in the first spec of a new app.

#### Changes

- **`writing-style.instructions.md`** new sections: plan first, docs, a new
  app. The frontmatter description names them.
- **`skills/implement-ticket/SKILL.md`** step 4 writes the plan to `specs/`
  and commits it. Step 5 updates the docs.
- **`skills/create-pr/SKILL.md`** the spec goes under Sources.
- **`README.md`** the list of rules the instructions file sets.
- **`install.sh`** the Codex line names the new rules.
- **`CHANGELOG.md`** an entry under Unreleased.

#### Steps

1. This plan.
2. The instructions file.
3. `implement-ticket`.
4. `create-pr`.
5. README, installer line, changelog.

#### Docs to update

- `README.md`: the rules the instructions file sets.
- This repo holds skills, no app, so it has no architecture or user flow docs.

### 2025-10-28 Ship rules, TODO.md, app-update and app-audit skills

Done on 2025-10-28, before the history was reset to one commit. The old commits sit under `refs/backup/main` in the local backup mirror of `agent-skills`.

#### Why

Agents left work half done and changes sat unmerged.

#### User flows it touches

- **Any change** goes through a worktree, a PR with a changelog entry and a merge on green CI.
- **Left over** goes to `TODO.md` in English.
- **Audit** app-audit reviews a whole app and fixes what it finds.
- **Updates** app-update adds in-app updates from GitHub releases.

#### Changes

- **`writing-style.instructions.md`** changed.
- **`install.sh`** changed.
- **`skills/app-audit/SKILL.md`** new.
- **`skills/app-audit/references/verify.md`** new.
- **`skills/app-update/SKILL.md`** new.
- **`skills/app-update/references/stacks.md`** new.
- **`skills/app-audit/references/briefs.md`** new.
- **`skills/app-audit/references/triage.md`** new.

#### Steps, in commit order

1. instructions: list work left undone in TODO.md, in English (cc79bbe, 2025-10-28)
2. app-update: add a skill for in-app updates from GitHub releases (aeafd45, 2025-10-28)
3. instructions: ship every change through a worktree and a PR that merges on green CI (2d2e305, 2025-10-28)
4. instructions: add a changelog entry to every PR (4c742bc, 2025-10-28)
5. app-audit: add a skill that audits a whole app and fixes what it finds (3c9836d, 2025-10-28)
6. app-audit: merge the PR on green CI, with no force push (26021aa, 2025-10-28)

#### Docs to update

- `AGENTS.md`
- `CHANGELOG.md`
- `README.md`
