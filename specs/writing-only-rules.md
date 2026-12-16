# The rules file holds only the writing rules

## What it does for the person

The installed writing rules apply before an agent sends text.

## User flows

The reader opens a pull request from its number or title in the agent's text.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

Plain text can carry a full URL. The reader's client controls whether it
renders that URL as clickable.

## Implementation checklist

- [x] WRITE-PR-01. Require a direct GitHub link for each pull request mention
      by title or number in the rules that load every turn. Depends on: none.
      Paths: `writing-style.instructions.md`, README, feature docs and changelog.
      Acceptance: chat and other linked text use the mention itself as the link.
      Plain text includes the full URL.
      Checks: pinned Markdown tools and installer smoke test.
      Evidence: [PR #199](https://github.com/workbench-soft/agent-skills/pull/199)
      and [main Checks](https://github.com/workbench-soft/agent-skills/actions/runs/49917606485).
- [x] WRITE-PR-02. Point Workbench Soft agents that load the private rules
      directly to the shared writing rules before writing. Depends on: WRITE-PR-01.
      Acceptance: the private rules and scheduled bootstrap reference the same
      canonical file.
      Checks: pinned Markdown tools and a readback from private main.
      Evidence: the checked instruction files matched private main. The
      organization register holds the rollout links.

## Changes

### 2026-12-16 Link pull request mentions

- **Why** a bare pull request reference makes the reader find its repository
  and number before opening it.
- **Delivery** the checked rule is on main. The installer uses it from the
  shared writing instructions. The release workflow skips Markdown-only pushes.

### 2026-10-30 The rules file holds only the writing rules

#### 2026-10-30

- **Why** the install wires `writing-style.instructions.md` into every agent
  on each turn. Its spec, ship, TODO and session end rules made a new user's
  agent merge PRs and add ads unasked.
- **Change** the file keeps "How to write". The other sections leave the
  repo.
- **Install** the Codex line names only the writing rules. An older block
  gets swapped on the next run, since its words differ.
- **turn-voice** reads the outcome marker when the person's own rules ask for
  one, and says the folder and the title without it.
