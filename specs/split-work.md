# Split work

## One-pager

Coding agents MUST split work into independently testable outcomes and ship each
through its own PR. Ready PRs MUST merge without optional CI or batch waits.

## Contract

- The rule MUST apply before any repository edit, regardless of agent, model,
  repository, checkout, connector or task entry point.
- Each safe slice MUST carry its tests and required docs. A coupled change MAY
  stay atomic only when splitting would leave an unsafe intermediate state.
- A dependent stack MAY be used. Ready parents MUST merge first; children
  MUST be reconciled against fresh default-branch state before merging.
- Required protections MUST stay enforced. Default-branch checks and release
  verification MUST remain separate from merge readiness.
- Local installers MUST discover the shared skill. Cloud clients MUST load it
  through enabled skills or explicit shared instruction and source access.

## Acceptance

- The workflow and ship-change entry points MUST require split-work.
- The generated catalog MUST expose the skill for discovery.
- A multi-fix request MUST produce separate PRs for independent fixes. A
  blocked slice MUST NOT hold back independent ready work.
- A single inseparable fix MUST remain a coherent PR.
- A stack MUST merge its safe parent immediately and retain only the child's
  delta after retargeting.
- A cloud agent MUST use supported connector operations and report actual
  merge and verification evidence rather than claim unavailable checks passed.
