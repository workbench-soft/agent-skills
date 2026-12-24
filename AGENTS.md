# Writing the Markdown in this repo

These rules MUST hold for every file under `skills/`. An agent loads those
files on each run, so each line costs tokens each time. The size caps MUST
hold for skills only. The other rules MUST also hold for `README.md` and the
instructions file. `install.sh` MAY ignore them.

## Structure

- `skills/<name>/SKILL.md` MUST contain the skill: frontmatter first, then the
  steps in the order the agent runs them.
- Detail that only one branch of the work needs SHOULD go to
  `skills/<name>/references/<topic>.md`, and SKILL.md MUST say when to read
  that file.
- `writing-style` holds every rule on words and layout. `review` and
  `create-pr` MUST load it and add only their own rules. Other files MUST NOT
  repeat a rule from it.

## Size

The cap MUST count prose lines. Fenced blocks and blank lines MUST NOT count,
since those examples are the templates the agent copies. Each file MUST stay
within the cap in its row.

| File             | Prose lines |
| ---------------- | ----------- |
| `SKILL.md`       | 300         |
| a reference file | 60          |

The prose budget script MUST exit 0:

```sh
mise x -- python scripts/check-prose-budget.py skills/*/SKILL.md skills/*/references/*.md
```

A file over its cap SHOULD move a section to a reference file or drop it.
Tighter wording SHOULD be the second resort.

## Key words

A rule names how hard it is with MUST, MUST NOT, SHOULD, SHOULD NOT or MAY.
A file MUST NOT spend a line on what the words mean, since the reader knows.

- **MUST, MUST NOT** breaking it ruins the output or the repo. Other rules
  SHOULD use SHOULD or MAY, since a page full of MUST hides the hard limits.
- **SHOULD, SHOULD NOT** the default, which the agent MAY break only with a
  reason given in the answer.
- **MAY** a real choice where either branch is fine.
- **Reasons** a rule SHOULD carry its reason when it isn't obvious. A reason,
  a description or an example MAY be plain prose with no key word.
- **Steps** a step SHOULD name who acts: "The agent sorts by severity", not
  "Sort by severity".
- **Lowercase** "must", "should" and "may" MUST NOT appear outside code and
  quotes. A softer rule MUST use SHOULD or MAY.

`scripts/keyword-check.mts` MUST pass on each file in scope. `mise run lint`
runs it.

## Prose

- A rule SHOULD take one line. The reason SHOULD appear only where the agent
  goes wrong without it.
- Three rules or more MUST be a list.
- A section SHOULD end at five bullets. Beyond that, it SHOULD split under a
  heading.
- A rule MAY have one example, and a Bad and Good pair SHOULD replace an
  explanation.
- Articles and filler SHOULD go wherever the line still reads: "The agent
  MUST read the repo rules first" beats "You should make sure to read the
  repo rules first".

## Verbatim regions

The agent copies fenced blocks, inline backticks and links as templates.
Squeezing or reformatting them changes what comes out. They MUST stay as they
are unless the edit is about them.

## Frontmatter

- `name` MUST equal the folder name.
- `description` MUST be one paragraph: when the skill applies, the words that
  trigger it, and what it produces. An agent sees only this before it loads
  the file, so the trigger words SHOULD count more than the prose.

## Language

- The skills MUST be in English.
- `LANGUAGE.md` beside a SKILL.md MUST name the language the skill answers
  in, and the installer MUST write that file. A SKILL.md MUST NOT name a
  language of its own.

## Skills

Repo skills MUST sit in `.agents/skills/`, a folder each, where Codex reads
them. `.claude/skills` MUST hold a copy of each for Claude Code and Copilot,
since a Windows clone without `core.symlinks` turns a link into a text file.
`scripts/check-skills.py` fails when a copy differs.

- **`add-skill`** the agent MUST load it to add or change a shared skill in
  `skills/` and run its checks.
- **Catalog** a metadata change MUST regenerate `skills/index.json` through
  `mise run skill-catalog`. The catalog MUST contain descriptions and paths only.

## Design system

These rules MUST hold for the pages in `skills/voice-test/ui/`.

- The agent MUST read the [vendored design guide](design/vendor/wbs/DESIGN.md)
  and the [canonical source](https://github.com/workbench-soft/agent-skills-private/blob/main/DESIGN.md) before changing the page.
- The agent MUST load the [design-tools skill](https://github.com/workbench-soft/agent-skills-private/blob/main/skills/design-tools/SKILL.md) before running a design command.
- The agent MUST run `mise run design-check` after a UI change, and
  `mise run design-sync -- <source> <approved-sha>` to move the snapshot.
  Files under `design/vendor/wbs/` and `skills/voice-test/ui/vendor/` MUST stay
  as the sync wrote them.
- `docs/design-system.md` MUST list each control that stays local, with its reason.
- **Public repo** the snapshot is public here, so a new pin MUST carry only
  text that the owner cleared for publication.

## Before you commit

1. `scripts/check-prose-budget.py`, `scripts/check-skills.py` and
   `scripts/keyword-check.mts` MUST exit 0.
2. Each rule SHOULD hold a key word, and no line SHOULD explain the key
   words.
3. Each MUST SHOULD hold up as "breaking this ruins the output". Others
   SHOULD drop to SHOULD or MAY.
4. A rule from `writing-style` MUST NOT be repeated.
5. Fenced blocks MUST stay unchanged unless the edit is about them.
6. The `writing-style` final checklist MUST pass over the prose.

## Commit and push

- Each change MUST ship as a PR with a line under `## Unreleased` in
  `CHANGELOG.md`, as `CONTRIBUTING.md` describes.
- The subject SHOULD start with the skill it changes: `review: ...`.
