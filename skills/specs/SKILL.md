---
name: specs
description: 'Use before any feature, change, refactor, migration or resumed implementation, in every local, cloud or delegated coding agent: "write a spec", "implement a spec", "напиши спеку", "доделай фичу". Finds one canonical spec per feature, commits and publishes the plan before code, tracks stable task IDs and acceptance evidence, and updates progress with each slice so another agent can resume without chat history.'
---

# Specs first, one per feature

The agent MUST keep a durable Markdown spec at the repository's existing spec
path, defaulting to `specs/<feature>.md`. The spec MUST be sufficient for a
new agent to continue from GitHub without the previous conversation.

## 1. Decide and find

The agent MUST read current main, the spec index or directory and relevant
existing specs before planning. The agent MUST use authorized repository
reads in a cloud or connector-only session.

| Change                                       | Spec                           |
| -------------------------------------------- | ------------------------------ |
| New feature or new app                       | New canonical spec             |
| Feature addition, removal or behavior change | Extend the existing spec       |
| Refactor, migration or rewrite               | Existing or new work spec      |
| Big fix across design, data or modules       | Extend the feature spec        |
| Small fix restoring documented behavior      | Correct affected existing spec |
| Docs, config or version-only maintenance     | Correct affected spec if any   |

- **Reuse** the agent MUST find the canonical spec before creating one. A
  repository's existing naming and location MUST take precedence. A new
  feature filename SHOULD use the feature name in kebab case.
- **Cross-repo** the agent MUST choose one authoritative spec in the owning
  repository or shared workspace. Each dependent repo MUST link that spec
  and record its own slice and evidence. IDs MUST match the canonical spec.
- **Resume** the agent MUST read the current spec, relevant main code, open
  PRs and available ownership claims. A checked item without supporting
  evidence MUST NOT count as verified work.
- **Small fixes** the agent MAY skip a new spec only for a narrow fix or
  non-feature maintenance that does not change requirements. The agent
  MUST update any affected existing spec and record the reason in the PR.

## 2. Write a resumable plan

The agent MUST load `one-pager` and write the full plan before its summary.
The agent MUST separate observed current behavior from the intended result.
Each planned slice MUST have a stable ID and a testable outcome.

The agent MUST use this structure or map these fields into the existing spec:

```text
# <Feature>

## One-pager

- Problem, target outcome, current state and next task.

## Scope and non-goals

## Current behavior and baseline

- Repo, revision, entry points, existing limitations.

## Target behavior and user flows

- Inputs, outputs, platform parity, UI states and failure paths.

## Design and decisions

- Modules, files, data/API contracts, alternatives and trade-offs.

## Acceptance and verification

- Observable criteria, relevant test commands, release checks.

## Implementation checklist

- [ ] F01: <outcome>. Depends on: none. Paths: <paths>.
  Acceptance: <observable result>. Tests: <commands or checks>.
  State: planned. Evidence: none.
- [ ] F02: <outcome>. Depends on: F01. Paths: <paths>.
  Acceptance: <observable result>. Tests: <commands or checks>.
  State: planned. Evidence: none.

## Continuation

- Updated: <date>. Baseline: <repo and SHA>.
- Active ownership: <claim or PR, or none>.
- Next: <unclaimed task ID and concrete action>.
- Blockers: <exact reason and resolution condition, or none>.

## Changes

### <date> <request or ticket>

- Why, decisions, changed scope, docs and evidence.
```

- **Size** the agent MUST give each slice enough detail to implement and
  verify independently. A small feature MAY have one task. The agent MUST
  use `split-work` for separate safe slices.
- **Decisions** the agent MUST record reasonable defaults and unresolved
  questions. Requirements MUST NOT depend on implicit chat context.
- **Quality** the agent MUST state relevant accessibility, performance,
  compatibility, security and error-state criteria or explain why they
  do not apply. A new app MUST include applicable launch planning.
- **Existing specs** the agent MUST preserve existing IDs and completed
  evidence. The agent MUST add missing handoff fields when next touching a
  spec. Older change entries MUST remain as history.

## 3. Publish before implementation

- **First commit** the agent MUST commit the new spec or changed plan before
  editing implementation files. The agent MUST publish that commit through
  an early PR or an independently mergeable spec-only PR.
- **Existing plan** the agent MAY reuse an adequate committed spec for an
  unchanged scope. The agent MUST record its task ID and spec revision
  before edits. Newly discovered scope MUST be planned and committed first.
- **Ownership** the agent MUST honor the repository's claim and branch
  rules. A checklist entry or an idle PR MUST NOT authorize takeover.
- **No approval wait** the agent MUST continue after publishing the plan.
  A missing current spec or unreadable mandatory skill MUST block new
  feature implementation, not other independent safe work.

## 4. Update every implementation slice

- **Before merge** the agent MUST update the spec with the implementation
  checklist, actual changes, PR reference and available test evidence.
  The spec MUST be included in the same PR. For a cross-repo slice the agent
  MUST update the repo-local linked record in that PR and deliver the
  canonical spec update through a linked PR.
- **Checkbox** the agent MUST tick an implemented task only when its code
  and acceptance evidence are present in the PR. The agent MUST distinguish
  implemented, merged and verified; a tick MUST NOT imply unrun checks
  passed. A partial or blocked task MUST stay unchecked with exact gaps.
- **Change of plan** the agent MUST update requirements, dependencies and
  the one-pager when they change. The agent MUST NOT erase failed checks or
  unresolved acceptance criteria to make a feature appear complete.
- **Before handoff** the agent MUST record the current task IDs, branch/PR,
  latest available SHA, test results, remaining steps and blockers in the
  spec or its linked active PR. The agent MUST reread the latest spec and
  preserve concurrent updates. Chat-only progress MUST NOT count.

## 5. Maintain the organization register

If applicable organization rules define a shared specification register, the
agent MUST read its current revision when creating, reviewing or updating a
spec. The agent MUST update the affected register entry with each published
plan, partial delivery, handoff or verification change.

- **Entry** the agent MUST link the canonical spec, owning repository,
  remaining task IDs or scope, actual state and exact evidence. A new plan
  MUST get an entry; a partially delivered spec MUST stay open.
- **Shared file** the agent MUST reread fresh main and preserve other
  agents' rows. A cross-repo register change MUST use its own authorized
  claim and linked PR. The agent MUST record the PR in the spec or feature PR.
- **Close** the agent MUST move an entry to completed only when the
  canonical spec and applicable delivery gates are verified. A blocked
  register update MUST remain a named outstanding task, not prevent an
  otherwise ready independent implementation merge.
- **No recursion** a register-only update MUST NOT create another feature
  spec or a register entry about itself.

## 6. Verify and close

- **After merge** the agent MUST reconcile the spec with fresh main and
  record the merged PR and main/check/release evidence. Pending or
  unavailable checks MUST remain explicit. The agent MUST update durable
  progress when verification changes, using a focused docs PR if needed.
- **Finish** the agent MUST report a feature complete only when all
  applicable tasks and required acceptance gates are verified. Follow-up
  checks MUST NOT delay an independently safe ready merge for optional CI.
- **Link** the agent MUST link the spec and task IDs in every feature PR.
  In a repo with `docs/features.md`, the affected feature section MUST end
  with `Spec: [<feature>](../specs/<feature>.md)` or the canonical cross-repo
  link. The agent MUST keep the spec after delivery.
- **Bookkeeping** a spec-only progress or evidence update MUST NOT recursively
  create a new feature spec.
