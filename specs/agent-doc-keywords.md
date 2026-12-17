# Agent docs in MUST, SHOULD and MAY

## What it does for the person

Each line an agent reads from this repo says how hard the rule is. An agent
MUST follow MUST, SHOULD follow SHOULD, and MAY pick either branch of MAY.

## How it works: modules, files, data

- **Scope** `AGENTS.md`, `writing-style.instructions.md`, each `SKILL.md`
  and each file under `references/`.
- **Rule** MUST and MUST NOT mark hard limits only. Other rules use SHOULD or
  MAY. Reasons, descriptions and examples MAY be plain prose. Lowercase forms
  MUST NOT appear outside code and quotes.
- **Check** `scripts/keyword-check.mts`, copied from the workspace repo, runs
  in `mise run lint`.

## Limits

- **Left out** headings, tables, fenced code, quotes and front matter.
- **Not checked** whether a MUST is a real hard limit. Review catches that.

## Changes

### 2026-12-17 Key words for rules, plain prose for reasons

- **Why** Opus 5.5 and GPT-6.2 Sol follow text closely. A MUST on every line
  hides the hard limits and pushes reasons out. Anthropic's prompting notes and
  OpenAI's AGENTS.md guide both advise fewer absolute words and more reasons.
- **Changes** the check fails only on a lowercase key word. `AGENTS.md` and
  `code.instructions.md` keep MUST for hard limits and allow plain reasons.

### 2026-11-01 Every rule gets a key word

- **Why** the owner asked that every agent doc follow the BCP 14 key words
  and use them in each rule. The old `AGENTS.md` kept steps and descriptions
  free of modals, and the owner's ask replaces that.
- **Changes** `AGENTS.md` rewrites its key word section, the lint task runs
  the check, and every skill and reference gets rewritten to pass it.
- **Steps** this spec, then `AGENTS.md` and the check, then the skills in
  groups.
