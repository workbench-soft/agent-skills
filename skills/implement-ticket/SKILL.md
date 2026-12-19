---
name: implement-ticket
description: 'Use when asked to implement a ticket: "do PROJ-123", "implement this ticket", "сделай тикет", a Jira link plus "do it". Reads acceptance criteria, plans independently safe slices, merges each ready PR immediately with the ticket key, verifies delivery and moves the ticket to its matching status.'
---

# Implement a ticket

The agent MUST read the ticket, load [split-work](../split-work/SKILL.md)
and deliver each independently safe slice through its own PR. The agent MUST
keep the ticket open until its acceptance criteria and verification are complete.

## 1. Read the ticket

The agent MUST take the key, such as `PROJ-123`, from the user's message or
link. Without a key, it MUST ask for one.

It MUST fetch the ticket with the `twg` CLI, or with the Jira tool it has:

```bash
twg jira workitem get PROJ-123 -o json
twg jira workitem comment query --issue-id PROJ-123 -o json
```

The agent MUST go through the summary, the description, the acceptance
criteria and each comment. Comments often change what is asked.

It MUST follow each link in the ticket: a Figma frame, a doc, a thread. It
MUST save the URLs, since the PR MUST link them.

- **Clear ask** it MUST be clear before the first edit. If it isn't, the
  agent MUST take the likeliest reading, write it in the spec and go on. The
  final answer MUST name it, and a question MAY come only at the end.
- **Split** the agent MUST divide large tickets into independently testable
  outcomes and deliver each ready PR immediately. It MUST continue with the
  remaining in-scope slices rather than stop at a proposal.

## 2. Read the repo rules

The repo rules MUST beat this skill. The agent MUST read whichever exist:

- **Agent files** it MUST read `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`,
  `.github/copilot-instructions.md`.
- **Commits** it MUST run `git log --oneline -15`, for how commit messages
  look and the ticket prefix.
- **Branches** it MUST run `git branch -r --sort=-committerdate | head -15`,
  for how branches are named.
- **Checks** it MUST find the commands that run the checks, in
  `package.json`, a `Makefile` or the CI config.

## 3. Choose the checkout

The agent MUST claim its files through `feature-queue` and isolate each slice
in its own branch and worktree through `ship-change`. If another session holds
a slice's files, the agent MUST select independent unblocked work when possible.
Existing local edits MUST stay untouched.

- **Branch name** a worktree branch MUST hold the ticket key and follow the
  repo's pattern. With no pattern, it SHOULD be `proj-123-short-slug`.
- **Where to run** each command MUST run in the chosen checkout.
- **`gh`** each `gh` call MUST start with `GH_PAGER=cat`.

## 4. Plan

Before planning, the agent MUST read the code the ticket reaches. It MUST
find the module that owns the behaviour, the code that calls it and its
tests.

The agent MUST write the plan with the `specs` skill: a new spec for a new
feature, or an entry with the ticket key in the feature's spec. A small bug
fix MAY skip it. The agent MUST commit it first, and then begin with no
question.

## 5. Write the change

### Low blast radius

- **Scope** the change MUST do the ticket's ask and stop there. It MUST NOT
  rename, reformat or fix code next door.
- **Shared parts** a public API, a shared config, a schema or a dependency
  MUST NOT change unless the ticket requires it. If it does, the plan MUST
  say so.
- **Packages** a new one SHOULD NOT be added. The repo or the language mostly
  covers the need already.
- **Less code** deleting SHOULD win over adding. The agent SHOULD look for
  code the change makes removable, and for a helper the repo already has.
- **Broken elsewhere** anything broken outside the ticket MUST stay untouched
  and go in the final report.

### Clean code, split into modules

- **One job per module** code with its own job SHOULD get its own file
  instead of swelling a file built for something else.
- **Match the neighbours** new code MUST copy the folder layout, naming,
  error handling and test placement around it.
- **Functions** each SHOULD do one thing, named for what it does.
- **No leftovers** dead code, commented-out code and a `TODO` MUST NOT be
  added.
- **Comments** a code comment MUST obey the `writing-style` rules for
  comments.

### Tests

The behaviour the ticket changes SHOULD get a test, in the style of the
repo's tests beside it. When the repo has no tests for that area, the report
MUST say so, and the agent MUST NOT build a test setup.

### Docs

Every doc the change makes stale MUST be updated in the same change:
`README.md`, `docs/architecture.md` and its diagrams, `docs/user-flows.md`,
`docs/features.md`. Any of them missing MUST be created. The docs MUST be the
only thing outside the ticket that the change touches.

`docs/features.md` MUST hold every feature of the app under its own heading:
what it does for the person, where they find it, its limits. A ticket that
adds, changes or removes a feature MUST update that entry.

## 6. Commit

Commits SHOULD stay separate, one for each step a reviewer can read alone:

- **Spec** the spec or its new entry in `specs/` SHOULD get its own commit.
- **Module** a new module and its tests SHOULD get one.
- **Hook** hooking it into the caller SHOULD get one.
- **Delete** deleting the code it replaces SHOULD get one.
- **Docs** the docs SHOULD get one.

After each commit the repo SHOULD still build and pass its checks. Two steps
that build only as a pair MUST share one commit.

- **Message** it MUST follow the repo convention and carry the ticket key as
  the log does. Without a convention, it SHOULD read
  `PROJ-123: <imperative line>`.
- **Staging** the agent MUST add only this step's files with
  `git add <files>`. `git add -A` and `git add .` MUST NOT be used.
- **Hooks** they MUST run. `--no-verify` and `--amend` MUST NOT be used.

A ticket's log SHOULD read like this:

```text
PROJ-123: add the plan for the 25 MB photo limit
PROJ-123: add the upload size check
PROJ-123: reject photos over 25 MB in the upload form
PROJ-123: drop the old 5 MB check
PROJ-123: document the photo limit in the upload flow
```

Unless the `writing-style` skill is already in context, the agent MUST load
it before the first message.

## 7. Check

Before shipping, the agent MAY run targeted lint and tests for the modules
touched, but full checks MUST NOT delay an otherwise permitted PR merge.
After merging, main checks MUST validate the result and failures MUST be fixed. An unpublished fix MUST join its step's commit. After
a push, the fix MUST go in a new commit.

A check already red on the default branch MUST follow the post-merge failure
process. It MUST NOT be reported as a successful verification.

## 8. Ship the change

Each independently safe slice MUST follow `ship-change` through its own PR.
The agent MUST load `create-pr` and put the ticket key first in each body.
The agent MUST attempt a SHA-guarded merge immediately when a slice is ready.
Optional PR CI and unfinished sibling slices MUST NOT delay merge. Required
GitHub protections MUST stay enforced. Main checks and delivery MUST be
verified afterward. The agent MUST refresh main and continue with the next
slice until the ticket is complete.

## 9. Move the ticket to its shipped status

The agent MUST list the transitions the ticket allows right now. The first
command below lists them, and the second one moves the ticket. The agent MUST choose a status that matches how the
change shipped: a review status while the PR is open, or a completion status
after the merge and delivery are verified.

```bash
twg jira workitem transition --id PROJ-123
twg jira workitem transition --id PROJ-123 --transition-id "In Review"
```

A ticket with unfinished slices MUST remain in progress. A fully implemented
ticket with outstanding review MUST use the project's review status. Verified
delivery of every required slice MUST use its completion status. The agent
MUST choose an available transition by name from the list.

- **Not offered** when the current status doesn't offer it, the agent MUST
  move the ticket to "In Progress", then try again.
- **Still not offered** the agent MUST stop, and report the current status
  with the transitions the ticket allows.
- **Other fields** none of them SHOULD change.

## 10. Report back

1. The report MUST give each slice's PR, merge state and verification evidence.
2. It MUST give the ticket key and the status it now has.
3. It MUST give the worktree path when it used one.
4. It MUST list the commits, a line each.
5. It MUST list whatever the agent noticed and left alone, a line each.

## Guardrails

- **History** a force push or amend MUST NOT happen. A rebase MUST follow
  repo rules and MUST only move unpublished commits.
- **Default branch** changes MUST reach it through the checked PR.
- **Other files** files outside the change MUST stay untouched, staged or
  not.
- **Ticket timing** a review status MUST wait for an open PR. A completion
  status MUST wait for the merge and verified delivery.
- **Worktree** it MUST stay while the PR waits on review. After delivery,
  `git-worktrees` MUST remove its folder and local and remote branches.
