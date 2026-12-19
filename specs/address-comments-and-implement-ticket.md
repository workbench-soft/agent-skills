# address-comments and implement-ticket skills

## One-pager

- **Contract** each independently safe ticket slice ships through its own PR.
- **Delivery** merge ready slices immediately and verify main afterward.
- **Status** the ticket remains open until all required slices are verified.

## What it does for the person

Answering review threads and carrying a ticket from plan to shipped code were manual every time.

## User flows

- **Address comments** one small commit and one reply per thread.
- **Do a ticket** follows split-work and repository rules. Each ready slice
  ships independently; the ticket status reflects the whole task.
- **Review** each comment is tagged C1 with its explanation E1.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

Ticket status transitions vary by project. Required protections remain active.

## Changes

### 2025-10-01 address-comments and implement-ticket skills

Done from 2025-10-01 to 2025-10-07, before the history was reset to one commit. The old commits sit under `refs/backup/main` in the local backup mirror of `agent-skills`.

#### Why

Answering review threads and doing a ticket from start to PR were manual every time.

#### User flows it touches

- **Address comments** one small commit and one reply per thread.
- **Do a ticket** follows the repo's checkout rules, then moves to the status
  that matches its direct push or PR.
- **Review** each comment is tagged C1 with its explanation E1.

#### Changes

- **`skills/address-comments/SKILL.md`** new.
- **`skills/review/references/final-checklist.md`** changed.
- **`skills/review/references/finding-shape.md`** changed.
- **`skills/review/references/part-4-findings.md`** changed.
- **`skills/review/SKILL.md`** changed.
- **`skills/review/references/architecture-pass.md`** changed.
- **`skills/review/references/deep-dive.md`** changed.
- **`skills/review/references/report-language.md`** changed.
- **`skills/implement-ticket/SKILL.md`** new.

#### Steps, in commit order

1. address-comments: one commit and one reply per review thread (d44ebea, 2025-10-01)
2. review: list every comment first, explanations after (a218787, 2025-10-01)
3. review: tag each comment C1 and its explanation E1 (7eca06b, 2025-10-02)
4. implement-ticket: do a ticket in a worktree, PR it, move it to In Review (dc41f43, 2025-10-02)
5. address-comments: keep each fix to the smallest diff (e243257, 2025-10-02)
6. address-comments: update the PR description when a fix changes behaviour (0037fac, 2025-10-07)

#### Docs to update

- `README.md`

### 2026-11-05 Follow repo checkout rules for tickets

- **Why** work should use clean `main` when the repo allows it and no active
  session edits the same files.
- **Changes** `implement-ticket` follows the repo's checkout and ship rules,
  with the worktree and PR path as its fallback.
- **Files** `skills/implement-ticket/SKILL.md`, `README.md` and this spec.
- **Steps** update this spec first, then the skill, README and changelog.
- **Docs** `README.md`, `CHANGELOG.md` and this spec.

### 2026-12-15 Deliver each ticket slice independently

- **Why** a large ticket is not a reason to delay ready fixes.
- **Changes** apply split-work to planning, ownership, PRs and ticket status.
- **Docs** update the README and feature description.

### 2026-12-19 twg in place of acli

- **Why** Atlassian's `twg` CLI covers Jira and Confluence in one binary, and the owner's PC has it.
- **Changes** `implement-ticket` views the ticket, reads its comments, lists its transitions and moves it with `twg`. An agent without `twg` uses the Jira tool it has.
- **Files** `skills/implement-ticket/SKILL.md`, `README.md`, `docs/features.md` and this spec.
- **Checked** each command against the help of `twg` 1.6.1. A run on a live ticket waits for the first Jira project.
