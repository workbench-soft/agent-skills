---
name: split-work
description: 'Use before every repository change, in any repo or coding agent, including fixes, features, refactors, review fixes, cloud and delegated tasks: "split work", "small PRs", "stacked PRs", "разбей работу". Split into independently testable and shippable outcomes; merge each ready PR immediately without waiting for optional checks or other slices.'
---

# Split work

## Plan before edits

- The agent MUST load applicable repository and delivery rules before editing.
- The agent MUST identify the smallest independently testable and safe-to-merge outcomes. Each slice MUST have one purpose, acceptance evidence and dependencies.
- Each slice MUST have its own PR. A single coherent fix MAY use one PR if further splitting would leave an unsafe or meaningless intermediate revision.
- Required tests, compatibility changes and feature docs MUST travel with their slice. The agent MUST prefer usable vertical slices over arbitrary file or line quotas.
- The agent MUST start with a ready dependency or independent slice. Planning MUST NOT replace delivery.

## Merge each ready slice

- The agent MUST isolate each independent slice in an owned branch from fresh default-branch state. Existing claims and other agents' edits MUST stay intact.
- Each slice MUST follow `ship-change` and applicable formatting, lint and validation rules.
- Once a slice is coherent and safe, the agent MUST open or mark its PR ready and immediately attempt a guarded merge. Optional CI, optional reviews and other slices MUST NOT delay the attempt.
- Known unsafe defects MUST be fixed or isolated. Required repository protections, approvals and checks MUST remain enforced.
- After merging, the agent MUST refresh the default branch and continue with the next slice. Independent work MAY proceed while another slice has a required blocker.

## Stack only when useful

- The agent SHOULD merge a safe prerequisite before starting its consumer. A dependent stack MAY be used if it saves time.
- A stacked PR MUST link its parent and contain only its own delta. The agent MUST merge ready parents in dependency order without waiting for the whole stack.
- After a parent merges, the agent MUST sync or rebuild the child from the fresh default branch and retarget it there. The agent MUST review its new diff and guard the new head SHA. Squash or rebase merges MUST NOT duplicate the parent's changes.
- An indivisible migration or compatibility change MUST stay atomic when no safe intermediate state exists. Its PR MUST explain why.

## Continue and verify

- The agent MUST split newly discovered independent work into a separate PR. Unrelated cleanup MUST NOT expand the active slice.
- This rule MUST apply to local, cloud, connector-only, scheduled and delegated agents. An agent without shell access MUST use authorized repository and PR operations. A delegating agent MUST pass this rule to each worker.
- The agent MUST reserve time and service calls for delivery before taking more work. An unavailable optional tool MUST be recorded as unverified, not used to justify batching.
- The agent MUST verify applicable default-branch checks and release evidence. A newer revision MUST contain the slice to count as verification. Regressions MUST get prompt repair PRs.
- The final report MUST distinguish each PR's merge state from its verification state. The original task MUST remain open until its requested slices and required verification are complete.
