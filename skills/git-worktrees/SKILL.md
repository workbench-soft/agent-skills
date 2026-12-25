---
name: git-worktrees
description: 'Use when work needs its own checkout, and again once it is finished: "make a worktree", "clean up the worktrees", "remove the branch", "сделай ворктри", "удали ворктри". Ship, implement-ticket, app-audit and review call it. Creates a worktree beside the repo off the latest default branch with its local files, trust and dependencies. After the merge removes the worktree, folder and branch, local and remote, and sweeps other finished ones.'
---

# Git worktrees

A worktree is an extra checkout of the repo, in a folder of its own. The
user's checkout MUST stay as it is, and the worktree MUST go once its work is
finished.

Each `gh` call MUST start with `GH_PAGER=cat`, since a pager would hang it.

## 1. Read the repo's own setup

A worktree skill or doc in the repo MUST beat the steps below. The agent MUST
search for one before running the first command:

```bash
git ls-files | grep -iE '(^|/)(skills/[^/]*worktree[^/]*/SKILL|[^/]*worktree[^/]*\.md)$'
grep -il worktree AGENTS.md CLAUDE.md CONTRIBUTING.md README.md 2>/dev/null
```

## 2. Sweep finished worktrees

The agent SHOULD run step 6 for every other worktree of this repo whose
branch has a merged PR. It MUST skip the main checkout and each worktree
under `.claude/worktrees/`. A worktree that fails
any check of step 6 MUST stay, and no question SHOULD go to the user. The agent
SHOULD empty the `.trash` folder beside each worktree folder too, since a stopped run
leaves folders there.

```bash
git worktree list --porcelain | awk '/^branch /{sub("refs/heads/","",$2); print $2}'
GH_PAGER=cat gh pr list --state merged --head "<branch>" --json number -q 'length'
```

## 3. Create

The agent MUST create the worktree off the latest default branch:

```bash
remote=$(git remote | grep -qx origin && echo origin || git remote | head -1)
default=$(GH_PAGER=cat gh repo view --json defaultBranchRef -q .defaultBranchRef.name)
git fetch "$remote" "$default"
main=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
dir="$(dirname "$main")/$(basename "$main")-<branch>"
git worktree add --no-track -b <branch> "$dir" "$remote/$default"
```

- **Own pick** the agent MUST choose the new branch and its name itself and
  MUST NOT ask the person. Claude Code MUST NOT call
  `mcp__ccd_directory__propose_branch`. A branch the person named MUST win.
- **Location** the folder MUST sit beside the main repo folder, named
  `<repo>-<branch>`. The path is built from the main repo, so starting in a
  subfolder ends in the same spot.
- **Short for Android** an Android build on Windows fails once a path passes
  260 characters. A worktree for such a build SHOULD take a short name, such
  as `m-sq`.
- **Upstream** `--no-track` MUST stop the branch from tracking the default
  branch. The first push MUST give it one: `git push -u "$remote" HEAD`.
- **Already there** when the branch or the folder exists, it might hold
  someone's work. The agent MUST leave it as it is and pick a new name with a
  suffix, such as `<branch>-2`, without a question.
- **Existing branch** to check one out, such as a PR under review, the agent
  MUST fetch it first and leave out `-b`:
  `git fetch "$remote" pull/<number>/head:<branch>`.
- **Where to run** from now on each command MUST run inside `$dir`.

## 4. Make it runnable

A new worktree is missing every file git ignores. The agent MUST copy over
from the main checkout what the checks and the app need:

- **Local config** the agent MUST copy `.env`, `.env.local`,
  `local.properties` (the Android SDK path), and certificates in a folder such
  as `.config/certs`, with `cp -a`.
- **Trust** the agent MUST run `mise trust` if the repo has a mise config, and
  `direnv allow` if it has `.envrc`.
- **Dependencies** the agent MUST install them with the repo's command and
  lockfile: `pnpm install --frozen-lockfile`, `bundle install`, `uv sync`.
- **Port** a dev server MUST pick a free port, so the user's copy keeps
  running apart.
- **Gradle** a build MUST run with `--no-daemon`, or with
  `GRADLE_OPTS=-Dorg.gradle.daemon=false` for a script that calls `gradlew`,
  so no daemon of it outlives the build. Daemons serve each checkout on the
  PC, the CI runners included.

The agent SHOULD list the ignored files to copy with this:

```bash
git -C "$main" ls-files --others --ignored --exclude-standard --directory \
  | grep -E '(^|/)(\.env[^/]*|local\.properties|[^/]*\.(pem|crt|key))$|^\.config/certs/'
```

- **Out of commits** a copied file MUST stay out of all commits. Git already
  ignores it, so `git add <files>` with only the change's names leaves it out.
- **On this machine** a copied file MUST NOT leave this machine.

## 5. Work

The agent SHOULD treat the worktree as a normal checkout. It MUST commit, push
and open the PR as the task's own skill says. Before step 6, the shell MUST be
out of `$dir`.

- **No stash** an agent in a worktree MUST NOT run `git stash`. Each worktree
  of a repo shares one stash, so a pop can take another agent's work.
- **Set aside** to put work aside, the agent SHOULD make a WIP commit on its
  own branch, or save a patch with `git diff > <file>`.

## 6. Remove

This step MUST run only once the work is finished:

- **Merged** the branch's PR MUST show as merged.
- **Review over** for a worktree made to read someone else's branch, the
  review MUST be posted or handed back.
- **Dropped** the user MUST have said to drop the work.

The agent MUST remove it with the script, from the main checkout. It runs the
checks below and the removal in one go. The `cd` MUST sit in a subshell, since
a bare `cd` in Claude Code moves the session to that folder:

```bash
(cd "$main" && sh ~/.agents/skills/git-worktrees/scripts/remove-merged.sh "$dir")
```

- **App worktrees** a worktree under `.claude/worktrees/` MUST stay. The
  Claude app made it for a session and removes it when the session is
  archived. Once it goes early, the app keeps a record of the gone git dir and
  refuses each new session from that folder. The script stops on it.
  A session for another repo MUST start with `use_worktree: false` and make
  its worktree here, per "Start a session" below.

- **Flags** `--dropped` MUST be added only when the user dropped the work.
  `--keep-remote` MUST be added for someone else's branch.
- **Kept** a line `kept <dir>: <reason>` MUST halt the removal. The worktree
  MUST stay, and a line in `TODO.md` MUST give the path and the reason.
- **Allowed** the install lets this exact command and the git commands below
  run without a prompt, so auto mode doesn't deny them. The agent MUST type
  the command as written, since the rule matches its text.

Without the script, the agent MUST check from the main checkout first. Unless
the user dropped the work, each line MUST print empty:

```bash
cd "$main"
git -C "$dir" status --short
git -C "$dir" stash list
head=$(GH_PAGER=cat gh pr view <branch> --json headRefOid -q .headRefOid)
[ "$(git -C "$dir" rev-parse HEAD)" = "$head" ] || echo "HEAD is not the PR head"
```

- **Unpushed commits** the PR head SHOULD be the reference. `@{u}` fails once
  GitHub deletes the merged branch, and its empty output would pass.

Any line with output MUST halt the removal. The worktree MUST stay, and a line
in `TODO.md` MUST give the path and what remains in it. Otherwise the agent
MUST move it to the trash folder beside the worktree, then drop it from git:

```bash
trash="$(dirname "$dir")/.trash"; mkdir -p "$trash"
mv "$dir" "$trash/$(basename "$dir")-$(date +%s)"
git worktree prune
git branch -D <branch>
git ls-remote --exit-code --heads "$remote" <branch> >/dev/null && git push "$remote" --delete <branch>
```

- **Why a move** `git worktree remove` deletes each file while the agent
  waits, and the `node_modules` of a worktree hold the agent for minutes on
  Windows. A rename on the same disk SHOULD take under a second. The trash
  MUST sit beside the worktree: a move to another drive copies each file,
  hangs on `node_modules` and fails on pnpm junctions.
- **Locked** a `mv` that fails with "Permission denied" or `EBUSY` means a
  process holds a file, most often a shell still inside `$dir` or a Gradle
  build run there. The agent MUST end only the processes whose command line
  holds `$dir`, as the hung process rules say, then move once more:

  ```bash
  win=$(cygpath -w "$dir")
  powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*$win*' -and \$_.CommandLine -notmatch 'Win32_Process|GradleDaemon|KotlinCompileDaemon' } | ForEach-Object { taskkill /PID \$_.ProcessId /T /F }"
  ```

- **Shared daemon** `gradlew --stop` and a kill of a Gradle or Kotlin daemon
  MUST NOT run. Each checkout of one Gradle version on the PC shares its
  daemons, so a stop ends the CI runner's build too. A folder still held
  MUST stay, with its line in `TODO.md`, and the next sweep of step 2 tries
  it again.

The agent MUST then empty the trash in the background and MUST NOT wait for it.
On Windows the path MUST be written out, and `rd` leaves the targets of pnpm
junctions alone. Elsewhere a background `rm -rf` MAY do the job:

```bash
powershell -NoProfile -Command "Start-Process cmd -WindowStyle Hidden -ArgumentList '/c','rd /s /q D:\WBS-worktrees\.trash'"
```

- **Branch delete** the agent MAY use `git branch -D` here, because the PR
  state or the user's word already settled that the work landed or isn't
  wanted. After a squash merge, `git branch -d` sees the branch as unmerged.
- **Someone else's branch** the remote branch MUST stay, as with a PR under
  review. Only the folder and the local branch MAY go.
- **Untracked files** the move skips the check of `git worktree remove`, so
  the status check above MUST print empty first. A file it lists MUST stay.

## 7. Start a session

Claude Code MUST start each session in the main checkout of its repo, with
`cwd` set to it and `use_worktree: false`. The Claude app keeps a record of
each folder's git dir. Once that record points at a gone worktree, the app
refuses each `use_worktree: true` start there with "could not anchor this
repository".

- **Brief** it MUST tell the session to make its own worktree through this
  skill before the first edit, and to leave the main checkout as it is.
- **No question** the start MUST pass `initiation: "user_asked"`, per "New
  sessions" of `workflow.instructions.md`.
- **Card** a refused start leaves a card. It can't set `cwd`, so its brief MAY move the session
  once with `change_directory` before the first step.
- **Failed start** the agent MUST retry once at once, with the same settings.
  Only a second failure MAY go to the person, through `person-steps`.

## 8. Report back

The answer MUST give a line for each worktree: its path, and whether it was
removed or kept, with the reason.

## Guardrails

- **User's checkout** it MUST stay on its branch, its files unchanged.
- **Unsaved work** a worktree holding uncommitted, stashed or unpushed work
  MUST NOT be removed.
- **Default branch** it MUST NOT be deleted, local or remote.
- **Session folder** the agent MUST NOT `cd` or `change_directory` out of
  the worktree its session runs in. A command in another folder MUST use
  `git -C`, an absolute path or a subshell.
