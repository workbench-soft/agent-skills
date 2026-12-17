---
name: feature-queue
description: 'Use in a git repo before any change and after it ships. Also on "queue it", "what are the other sessions doing", "поставь в очередь", "кто ещё работает над приложением". Each session claims its files on this PC, waits when claims overlap, and uses a worktree and PR. Claims stay until the PR merges or closes.'
---

# Feature queue

Sessions on one repo MUST take turns on the files they share. They SHOULD run
side by side on the rest. Each change MUST use a branch and worktree through
`ship-change` once no claim overlaps its files.

## 1. Plan the area

Before choosing a checkout, the agent MUST list every file the change edits or
adds, from the spec entry and a read of the code.

- **Folder** a change that rewrites a whole folder MAY claim the folder as
  `src/upload/`. A claim on a folder covers each file inside.
- **Shared files** the agent MUST include shared files in the area so direct
  edits cannot overlap silently. Branch PRs MUST still merge shared files by
  keeping both sides where `.gitattributes` allows it.

## 2. Read the board

The board MUST be `~/.agents/queue/<repo>/`, a file per session
named `<session>.md`. The agent MUST read each claim of the repo:

```bash
board=~/.agents/queue/<repo>; mkdir -p "$board"
for f in "$board"/*.md; do [ -e "$f" ] && echo "== $f" && cat "$f"; done
```

The agent MUST delete a stale claim before it compares:

- **Merged** a claim with a `branch` value MUST go when
  `gh pr list --head <branch> --state all` shows its PR merged or closed.
- **Gone** a `working` claim MAY go when its worktree is missing and its
  session has ended. An open PR MUST keep its claim.
- **Silent** a `waits for` claim MUST go when its file is older than 30 minutes,
  since a waiting session touches it on each check.
- **Legacy** an old `main` claim MAY be removed once its session is confirmed
  ended. New work MUST use a branch claim and PR.

## 3. Claim

The agent MUST write its claim before the worktree, in this shape:

```markdown
state: working
since: 2026-11-02 16:55
session: <session title or link>
branch: <feature branch>
worktree: ~/code/memories-feature
area: src/upload/queue.ts, src/upload/ui/
```

- **No overlap** the state MUST be `working`, and `ship-change` chooses the checkout.
- **Overlap** a path in two areas, or a file inside a claimed folder, MUST
  set the state to `waits for <session>`. The session MUST be the working
  claim it overlaps, or else the waiting claim with the earliest `since`.
- **Race** the agent MUST read the board once more after the write. When two
  claims overlap and both say `working`, the later `since` MUST switch to
  `waits`. On a tie, the session name later in sort order MUST switch.

## 4. Wait

A waiting agent MUST check every 2 minutes in a background loop, touch its
claim each time, and pick the work up when the loop ends:

```bash
while [ -e "$board/<blocker>.md" ]; do touch "$board/<session>.md"; sleep 120; done
```

- **Turn** the agent SHOULD end its turn with `⏳ !!!RUNNING!!!` and the
  session it waits for, and resume on the loop's exit.
- **Next** once the blocker's claim is gone, the agent MUST run steps 2 and 3
  again, since another claim MAY be first in line.
- **Fresh base** the worktree MUST then come off the latest `main`, through
  `git-worktrees`, so it holds the blocker's merge.

## 5. Open the PR

The agent MUST open a draft PR after the first commit through `ship-change`,
so other sessions see the work. Optional checks and reviews MUST NOT delay the
merge, as `ship-change` says.

- **Dropped** work the person drops MUST close its PR.

## 6. Grow the area

A file outside the area, found mid-work, MUST send the agent back to the
board.

- **Free** the agent MUST add the file to its `area` line.
- **Claimed** the agent SHOULD ship what it has, then queue the rest under a
  new branch from step 3.

## 7. Merge shared files

The repo's `.gitattributes` MUST keep both sides of the shared files on a
merge. The agent MUST add the lines missing for the repo's files in its PR:

```text
CHANGELOG.md merge=union
TODO.md merge=union
docs/features.md merge=union
docs/user-flows.md merge=union
src/i18n/*.ts merge=union
```

- **GitHub** the merge on GitHub ignores the driver. On a conflict there, the
  agent MUST merge `origin/main` into the branch locally and push it.
- **Lockfile** a lockfile conflict MUST take the file from `main`, then the
  install MUST rebuild it: `git checkout --theirs pnpm-lock.yaml` and
  `mise x -- pnpm install --lockfile-only`. `Cargo.lock` MUST rebuild with
  `mise x -- cargo metadata --format-version 1 >/dev/null`.
- **Check** after a union merge the agent SHOULD read the merged catalog or
  changelog for a duplicate key or a doubled line.
- **Other files** a conflict in a file of the area means the queue missed a
  path. The agent MUST fix it by hand and add the path to the area rule of
  step 1 in its answer.

## 8. Leave

Once the PR merges or closes, the agent MUST delete its claim and drop stale
claims from step 2. A branch push MUST NOT release the claim.

- **Release** the agent MUST verify main checks and the release through
  `ship-change`, after the merge. Only checks GitHub requires MUST pass first.
- **Phone test** optional batch tests MAY follow the verified CI release.
  They MUST NOT replace required device checks or release verification.
- **Cleanup** the agent MUST remove its worktree only after delivery is
  verified. Another session's checkout or process MUST stay untouched.
