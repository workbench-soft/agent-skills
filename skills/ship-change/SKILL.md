---
name: ship-change
description: 'Use in a git repo once a change is planned, after specs, and again at commit, merge and cleanup. Also on "ship it", "open the PR", "merge it", "залей", "смёржи". Claims files, isolates edits, opens a PR, verifies current-head checks and required reviews, then merges and verifies main and the release.'
---

# Ship every change

Every change MUST use a branch and PR. The agent MUST carry it through checks,
merge and release without waiting to be asked. A clean checkout MUST NOT
permit a direct push to the default branch.

## Prepare the PR

1. **Queue** the agent MUST claim planned files through `feature-queue` and
   check local edits. Overlapping claims MUST wait for their owner.
2. **Isolate** the agent MUST use `git-worktrees` from the latest default
   branch. Another session's edits MUST stay untouched.
3. **Record** the change MUST follow the repo's spec and changelog rules.
   Missing changelogs MUST get `CHANGELOG.md` with `## Unreleased`.
   Feature changes MUST update their docs in the same PR.
4. **Validate** the agent MUST install pinned dependencies and run the repo's
   applicable lint, tests and builds. Remote edits MUST get the validation
   local hooks normally enforce. CI MAY supply checks this machine cannot run.
5. **Publish** the agent MUST open a draft PR after the first commit and push
   later commits to it. Before marking it ready, the agent MUST update its
   description through `create-pr` with the changes and validation evidence.

## Verify the current head

The agent MUST find applicable checks from the repo's workflows and branch
rules. An empty checks list MUST NOT count as success. Missing PR triggers
MUST be repaired so changes get checked before merging.

- **Exact revision** every applicable check MUST pass for the PR's current
  head SHA. A passing run on an earlier commit MUST NOT count.
- **Blockers** failed, pending, cancelled or missing checks MUST block the
  merge. A skipped job MAY count only when its documented scope excludes the
  change. An unexpected skip MUST be investigated.
- **Reviews** required approvals and unresolved blocking reviews MUST stay
  enforced. The agent MUST keep the PR and worktree while they are pending.
- **Honest checks** the agent MUST fix failures without disabling gates or
  replacing their results with success. A test repair MUST preserve the
  behavior it protects and prove the original failure is caught.
- **Updates** a new commit or conflict resolution MUST get fresh checks.
  The agent MUST inspect the latest head again immediately before merging.

## Merge and verify delivery

1. **Merge** the agent MUST use the repo's merge method with an expected head
   SHA. A changed head MUST stop the merge and return to validation.
   Force pushes, `--no-verify` and `gh pr merge --admin` MUST NOT be used.
2. **Main** the agent MUST identify the merged revision and wait for its
   applicable main checks. Documented concurrency MAY cancel that run for a
   newer main revision. The replacement MUST contain the merged change and
   pass its applicable checks and delivery verification. A genuine failure
   MUST be diagnosed and fixed; unrelated later green checks MUST NOT count.
3. **Release** the agent MUST wait for the release or deployment that includes
   the change. It MUST inspect the actual artifact or live app and its smoke
   check. A legitimate docs-only release skip MAY be reported with its reason.
4. **Failure** a failed main check or release MUST stay active work. The agent
   MUST repair it through another checked PR and verify delivery again.
5. **Cleanup** after verification, the agent MUST remove its worktree and
   branches through `git-worktrees` and release any remaining queue claim.
   The final report MUST link the PR and
   checks and state any remaining blocker without claiming completion.

The agent MAY use this guarded merge after verifying all checks and reviews:

```bash
set -eu
pr_head=$(GH_PAGER=cat gh pr view "$pr" --json headRefOid --jq .headRefOid)
GH_PAGER=cat gh pr checks "$pr" --watch
GH_PAGER=cat gh pr merge "$pr" --squash --match-head-commit "$pr_head"
```

## Deploy from this machine

A repo with CI deployment MUST use that deployment and verify its result.
The agent MUST NOT start a competing deployment while CI owns it.
An authorized local deployment MUST wait for successful checks of the
revision it deploys.

- **Revision** the agent MUST fetch the latest default branch and deploy its
  verified revision from a clean checkout. A newer unverified revision MUST
  return to validation. An older build MUST NOT replace a newer deployment.
- **Tokens** a task that needs a secret MUST use the secret manager's run
  wrapper. Tokens MUST NOT appear in logs or the final answer.
- **Task** the agent MUST use the repo's deployment task and collect its
  result. It MUST load the live app and verify the delivered revision.
- **Owned CI** Android and Play releases MUST stay with their release
  workflow. Deployments that restart shared servers or drop live calls MUST
  follow the repo's authorized release process.
- **Failure** a failed deployment MUST get a new checked fix. A successful
  command alone MUST NOT replace verification of the live result.

## Native and manual checks

- **Release build** a change to shrink settings, keep rules or native code
  MUST pass the repo's release build and launch check before merging.
  Native package changes MUST get the same check. A crash MUST block merging.
- **Launch gate** an app release SHOULD open its build and stop on a crash
  before publishing. A missing gate SHOULD be added in a checked PR.
- **Manual follow-up** optional phone checks MAY follow the verified CI
  artifact. They MUST NOT replace required browser, emulator or device gates.
- **Other skills** audit, ticket and rewrite skills MUST follow these gates.
  A rewrite MUST preserve history unless the person separately requests a
  history reset with that skill's safeguards.
