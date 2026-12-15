# A skill that asks for specs, one per feature

## What it does for the person

- **Ask** the owner wants specs written per feature. Work on a feature that
  already has a spec adds to that spec, and a bug fix needs none unless it is
  a big one.
- **Now** the instructions file asks for a new dated file for every change,
  bug fixes too. One feature ends up spread over many files, and small fixes
  pay for a plan nobody reads.
- **Gap** the rule lives only in the instructions file, with no steps for
  finding the feature's spec or for a bug fix.

## User flows

None written down yet.

## How it works: modules, files, data

Each entry below names the files it changed.

## Limits

None written down yet.

## Changes

### 2025-10-29 A skill that asks for specs, one per feature

#### Why

- **Ask** the owner wants specs written per feature. Work on a feature that
  already has a spec adds to that spec, and a bug fix needs none unless it is
  a big one.
- **Now** the instructions file asks for a new dated file for every change,
  bug fixes too. One feature ends up spread over many files, and small fixes
  pay for a plan nobody reads.
- **Gap** the rule lives only in the instructions file, with no steps for
  finding the feature's spec or for a bug fix.

#### User flows it touches

1. The user asks for a new feature. The agent loads `specs`, writes
   `specs/<feature>.md` and commits it before the code.
2. The user asks to change a feature that has a spec. The agent finds that
   file and adds a dated entry to it, then updates the parts the change makes
   stale.
3. Later in the same session the user asks for another tweak to that feature.
   The agent extends the same entry, with no new file.
4. The user asks to fix a bug. The agent skips the spec. A fix that changes
   the design, the data or several modules gets an entry in the feature's
   spec.

#### Changes

- **`skills/specs/SKILL.md`** the steps: decide if a spec is needed, find the
  feature's spec, write or extend it, commit it first, keep it true.
- **`writing-style.instructions.md`** "Plan first" points at the skill and
  states the per feature rule and the bug fix rule.
- **`skills/implement-ticket/SKILL.md`** the plan step follows `specs`.
- **`skills/rewrite-repo/SKILL.md`** the plan file loses its date.
- **`skills/create-pr/SKILL.md`** the spec link covers a spec the branch
  updates.
- **`README.md`** and **`CHANGELOG.md`** the new skill and the new rule.

#### Steps, in commit order

1. This plan.
2. The skill.
3. The instructions file and the skills that name a spec path.
4. README and changelog.

#### Docs to update

- `README.md`: the skill under What you get, and the Plan first bullet.
- This repo holds skills, no app, so it has no architecture or user flow docs.

### 2026-11-02 The features doc links each spec

- **Why** features shipped with a spec that no doc pointed to, so a reader of `docs/features.md` could not find the plan behind a feature.
- **Changes** `skills/specs/SKILL.md` asks for a `Spec:` link at the end of the feature's section in `docs/features.md`.
- **Docs** `docs/features.md` of this repo links each spec the same way.

### 2026-12-16 Spec first and resumable delivery

- **Why** every feature needs a durable plan before implementation. A different agent must be able to resume from GitHub without chat history.
- **Decision** extend the existing `specs` skill. Keep one canonical spec per feature and give each slice a stable ID, dependencies, acceptance criteria and evidence.
- **Delivery** commit the plan before implementation. Publish an early PR or merge an independent plan. Update the checklist in each implementation PR and record post-merge verification separately. Keep incomplete work visible.
- **Scope** shared workflow, spec and ship skills, catalog, README, feature docs and changelog. Private rules, cloud worker paths and GPT sync templates follow in the private repository.

#### Acceptance checklist

- [x] S01: Shared spec format and resume rules cover new and existing specs, small fixes, cross-repo work and concurrent agents.
- [x] S02: Shared workflow and shipping rules require a committed plan and matching progress updates for local, remote and delegated agents.
- [x] S03: Catalog and docs match the changed skill. Main and applicable release checks remain recorded separately.

#### Continuation

- Baseline: `41b2c8a0a332e1f0d125186e2d7d5494fef61a1f` in `workbench-soft/agent-skills`.
- Implementation: PR [#191](https://github.com/workbench-soft/agent-skills/pull/191) contains S01-S03. The checklist marks implemented scope, not merged or verified delivery.
- Next: merge PR #191, verify main and update Workbench-specific cloud and account rules.
- Verification: pending. Pinned Oxfmt and markdownlint-cli2 were requested; registry DNS failed. The catalog entry and skill metadata were compared. Full skill checks, main and release remain unverified. Account adoption is separate.

### 2026-12-16 Maintain the organization specification register

- **Why** an organization-wide register must track new plans, partial delivery and verified closure without relying on chat history.
- **Decision** the shared skill follows an organization register when one is configured. The organization-specific rules define its location and ownership. Use linked, independently merged documentation PRs for cross-repository updates; never bypass claims or required protections.

#### Acceptance checklist

- [x] S08: The spec skill requires registry reconciliation when publishing or updating a spec, including handoffs and post-merge verification.
- [x] S09: Shared workflow and shipping rules retain the registry evidence and prevent unverified completion. Documentation remains aligned.

#### Continuation

- Baseline: `a6120c5e12d9e169854b7d066a48e63e30881628`.
- Implementation: [PR #192](https://github.com/workbench-soft/agent-skills/pull/192) adds shared registry upkeep to specs, workflow and ship-change. Existing registry rows and ownership remain protected. Merge and verification are separate.
- Next: merge the shared rule, wire the private organization register path and update the actual workspace register.
- Verification: previous spec-first PR [#191](https://github.com/workbench-soft/agent-skills/pull/191) merged as `a6120c5e12d9e169854b7d066a48e63e30881628`. Required checks and release verification are not yet confirmed. Pinned formatter/linter unavailable in this isolated shell (npm EAI_AGAIN).
- Shared rule merged in [#192](https://github.com/workbench-soft/agent-skills/pull/192) as `f557d706f0f98cc26b0496926d2817d36c61e3f0`. Main Markdownlint reported table alignment; [#193](https://github.com/workbench-soft/agent-skills/pull/193) repaired it. The next main run 49557763223 passed Markdownlint but reported Oxfmt on the spec skill. The template is now a plain-text copyable block with blank lines. Pinned local Oxfmt remains unavailable; exact formatter parity and main release remain unverified.
- Workspace register: [#674](https://github.com/workbench-soft/workspace/pull/674) and [#679](https://github.com/workbench-soft/workspace/pull/679) merged. The private rollout spec retains account adoption and runtime acceptance gaps.
