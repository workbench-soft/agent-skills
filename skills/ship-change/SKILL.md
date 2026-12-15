---
name: ship-change
description: 'Use in a git repo once a change is planned, after specs, and again at commit, merge and cleanup. Also on "ship it", "open the PR", "merge it", "залей", "смёржи". Claims files, isolates edits, opens a PR, immediately requests a guarded merge without waiting for optional branch CI, then verifies main and the release.'
---

# Ship every change

Every change MUST use a branch and PR. The agent MUST request merge immediately
when ready, without waiting for optional CI, then verify main and release. A clean checkout MUST NOT
permit a direct push to the default branch.

Before any edit, the agent MUST load [split-work](../split-work/SKILL.md)
and apply this delivery workflow to each independently safe slice. The agent
MUST NOT batch ready slices into one PR or wait for an unfinished sibling.

## Prepare the PR

1. **Queue** the agent MUST claim planned files through `feature-queue` and
   check local edits. Overlapping claims MUST wait for their owner.
2. **Isolate** the agent MUST use `git-worktrees` from the latest default
   branch. Another session's edits MUST stay untouched. The agent MUST pick
   the new branch itself, without a question, unless the person named one.
   Claude Code MUST NOT call `mcp__ccd_directory__propose_branch`.
3. **Record** the agent MUST load `specs`. The agent MUST commit and publish
   a feature plan before implementation or reuse an adequate committed plan.
   Missing changelogs MUST get `CHANGELOG.md` with `## Unreleased`.
   Each feature slice MUST update its spec checklist and docs in the PR.
4. **Commit quality** before every commit, the agent MUST run repository-pinned
   formatting and lint on applicable changed files. It MUST fix or isolate
   known violations and rerun affected checks. Cloud/API agents MUST explicitly
   attempt both through approved tools; unavailable checks MUST be recorded as
   unverified, not passed. Unrelated edits MUST remain untouched.
5. **Validate** the agent MAY run other targeted checks that catch immediate
   risks. Full builds and test suites MUST run after merge on main; optional
   branch CI MUST NOT gate a GitHub-permitted merge.
6. **Publish** the agent MUST open a draft PR after the first commit and push
   later commits to it. Before marking it ready, the agent MUST update its
   description through `create-pr` with the changes and validation evidence.

## Merge immediately; check afterward

The agent MUST request merge as soon as the PR is ready. Pending, skipped,
failed, missing or cancelled optional PR checks MUST NOT delay this request.

- **Current SHA** the agent MUST inspect the latest head and guard its merge
  with that expected SHA. A changed head MUST get a fresh merge attempt.
- **GitHub protections** required reviews, required checks and branch
  restrictions MUST NOT be bypassed. A blocked merge MUST report GitHub's
  exact reason without inventing an approval or claiming completion.
- **Evidence** the agent MUST verify main CI after merge, fix real failures
  without weakening tests, and re-run release verification on the fix.
- **No wait** optional branch CI MUST NOT become a pre-merge wait, including
  in background retries or when the PR is marked ready.
- **Spec gate** before marking a feature PR ready, the agent MUST verify the
  pre-implementation plan commit or recorded main spec revision. The agent
  MUST verify task IDs and matching spec progress in the diff. A missing
  plan or progress update MUST be repaired before the merge attempt. The
  agent MUST link any required organization register update or record its
  exact outstanding blocker. Independent safe merges MUST remain immediate.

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
   MUST reconcile the feature spec with actual merged and verification evidence. The agent
   MUST repair it through another immediate-merge PR and verify delivery again.
5. **Cleanup** after verification, the agent MUST remove its worktree and
   branches through `git-worktrees` and release any remaining queue claim.
   The final report MUST link the PR and
   checks and state any remaining blocker without claiming completion.

The agent MUST use the guarded merge immediately when the PR is ready:

```bash
set -eu
pr_head=$(GH_PAGER=cat gh pr view "$pr" --json headRefOid --jq .headRefOid)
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

- **Release build** shrink settings, keep rules, native code and native
  packages MUST pass the release build and launch gate before publication.
  Optional PR checks MUST NOT block an otherwise permitted merge.
- **Launch gate** an app release SHOULD open its build and stop on a crash
  before publishing. A missing gate SHOULD be added in a checked PR.
- **Manual follow-up** optional phone checks MAY follow the verified CI
  artifact. They MUST NOT replace required browser, emulator or device gates.
- **Other skills** audit, ticket and rewrite skills MUST follow these gates.
  A rewrite MUST preserve history unless the person separately requests a
  history reset with that skill's safeguards.
