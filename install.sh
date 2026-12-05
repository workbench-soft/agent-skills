#!/bin/sh
# Links every skill in this repo into each coding agent found on this machine.
# Run it from a clone, or pipe it to sh and it clones into ~/.agent-skills.
set -eu

repo=https://github.com/workbench-soft/agent-skills.git
lang=""
uninstall=0
yes=0
context_only=0
# Each rules file loads on every turn of every agent.
rule_names="writing-style.instructions.md workflow.instructions.md code.instructions.md"
rules_open='<!-- agent-skills: writing rules -->'
rules_close='<!-- agent-skills: end -->'
hook_marker='# agent-skills: relink hook'
hook_names="post-merge post-checkout post-rewrite"

# Set so the pull below, or a run a hook started, doesn't start the hooks again.
AGENT_SKILLS_HOOK=1
export AGENT_SKILLS_HOOK

# Each agent reads these files on every turn, so the writing rules apply
# unasked. Claude follows an @path. Codex and Kimi Code get the path spelled out.
claude_rules="$HOME/.claude/CLAUDE.md"
codex_rules="${CODEX_HOME:-$HOME/.codex}/AGENTS.md"
kimi_rules="$HOME/.kimi-code/AGENTS.md"
opencode_rules="${XDG_CONFIG_HOME:-$HOME/.config}/opencode/AGENTS.md"

# Each agent's global skills folder under $HOME, without the /skills at the
# end. Only agents already installed get a link.
agent_homes="
.adal
.agents
.aider-desk
.astrbot/data
.augment
.autohand
.bob
.claude
.codeartsdoer
.codebuddy
.codeium/windsurf
.codemaker
.codestudio
.codex
.commandcode
.config/crush
.config/devin
.config/goose
.continue
.copilot
.cursor
.factory
.forge
.hermes
.iflow
.inferencesh
.jazz
.junie
.kilocode
.kiro
.kode
.lingma
.mcpjam
.moxby
.mux
.neovate
.ona
.openclaw
.openhands
.pi/agent
.pochi
.qoder
.qoder-cn
.qwen
.reasonix
.roo
.rovodev
.snowflake/cortex
.tabnine/agent
.terramind
.tinycloud
.trae
.trae-cn
.vibe
.zcode
.zencoder
"

usage() {
  cat <<'EOF'
Usage: ./install.sh [--lang <language>] [--context-only]
       ./install.sh --uninstall [--yes]

  --lang <language>  Language for the long review text. Default English.
                     Example: --lang Russian
  --uninstall        Remove these skills from every agent folder on this
                     machine. Lists what it found and asks first.
  --yes              Answer yes to the uninstall question.
  --context-only     Link skills and rules only, from an existing clone.
                     Leave hooks, permissions, MCP and tool installs alone.

The skills live in one folder and every agent gets a symlink to it, so there is
only ever one copy to edit. Git hooks in that folder run the install again
after a pull, so new skills get linked. Run it again after you install a new
agent. A rerun keeps the language picked last time.
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --lang | -l)
      [ $# -ge 2 ] || {
        echo "--lang needs a language" >&2
        exit 1
      }
      lang=$2
      shift 2
      ;;
    --uninstall)
      uninstall=1
      shift
      ;;
    --context-only)
      context_only=1
      shift
      ;;
    --yes | -y)
      yes=1
      shift
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      echo "unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

# Not inside a clone: get the skills before linking them.
if [ -f "$0" ] && [ -d "$(dirname "$0")/skills" ]; then
  root=$(cd "$(dirname "$0")" && pwd)
else
  if [ "$context_only" -eq 1 ]; then
    echo "--context-only needs install.sh from an existing clone" >&2
    exit 1
  fi
  root=${AGENT_SKILLS_DIR:-$HOME/.agent-skills}
  if [ -d "$root/.git" ]; then
    # A failed pull, offline or on a detached commit, falls back to the disk.
    git -C "$root" pull --ff-only --quiet ||
      echo "could not refresh $root, installing the copy on disk" >&2
    # A pull doesn't restore files deleted by hand, so check out those alone.
    # A checkout of . would also throw away the person's edits to the rules.
    git -C "$root" -c core.quotePath=false ls-files -d | while IFS= read -r file; do
      git -C "$root" checkout --quiet -- "$file"
    done
  else
    git clone --quiet --depth 1 "$repo" "$root"
  fi
fi

have_skills=0
for dir in "$root"/skills/*/; do
  if [ -d "$dir" ]; then have_skills=1; fi
done
if [ "$have_skills" -eq 0 ]; then
  echo "no skills in $root/skills, nothing to install" >&2
  exit 1
fi

prompt_user() {
  if [ -t 0 ]; then
    printf '%s' "$1"
    read -r answer || answer=""
  # An agent shell or CI has a /dev/tty that fails to open.
  elif (: </dev/tty) 2>/dev/null; then
    printf '%s' "$1" >/dev/tty
    read -r answer </dev/tty || answer=""
  else
    answer=""
  fi
}

# Quoted everywhere, since "Application Support" has a space in it.
# On Windows the last path is %APPDATA%\Code\User.
vscode_dirs="$HOME/Library/Application Support/Code/User
$HOME/.config/Code/User
$HOME/AppData/Roaming/Code/User"

# Git Bash copies on ln -s unless told otherwise, and a real symlink takes
# Developer Mode. Without it folders get junctions, which need no rights, and
# the rules file gets a copy that each run refreshes.
link_kind=symlink
case $(uname -s) in
  MINGW* | MSYS* | CYGWIN*)
    MSYS=winsymlinks:nativestrict
    CYGWIN=winsymlinks:nativestrict
    export MSYS CYGWIN
    probe=$(mktemp -d)
    : >"$probe/file"
    ln -s "$probe/file" "$probe/link" 2>/dev/null || link_kind=junction
    rm -rf "$probe"
    ;;
esac

make_link() {
  if [ "$link_kind" = symlink ]; then
    ln -sfn "$1" "$2"
    return
  fi
  rm -f "$2"
  if [ -d "$1" ]; then
    # Stops Git Bash from turning /c and /J into Windows paths.
    MSYS2_ARG_CONV_EXCL='*' cmd /c mklink /J "$(cygpath -w "$2")" "$(cygpath -w "$1")" >/dev/null
  else
    cp "$1" "$2"
  fi
}

rule_line() { # agent name
  case $2 in
    writing-style*) what="how to write text a person reads." ;;
    workflow*) what="how each change gets planned, shipped and reported." ;;
    *) what="the rules for code and agent docs." ;;
  esac
  case $1 in
    claude) echo "@~/.agents/$2" ;;
    opencode) echo "The agent MUST read ~/.agents/$2 once unless already in context: $what" ;;
    *) echo "Follow ~/.agents/$2: $what" ;;
  esac
}

append_rules_block() { # file agent
  file=$1
  dir=${file%/*}
  if [ ! -d "$dir" ]; then return 0; fi
  before=$(cat "$file" 2>/dev/null || true)
  # The block gets written fresh each run, so older words go.
  if [ -f "$file" ] && grep -qxF "$rules_open" "$file"; then
    strip_rules_block "$file" || return 0
  fi
  # A rules file the person wired in by hand keeps that line.
  body=""
  for name in $rule_names; do
    if [ -f "$file" ] && grep -qF "$name" "$file"; then continue; fi
    body="$body$(rule_line "$2" "$name")
"
  done
  if [ -n "$body" ]; then
    # Exactly one blank line before the block, after any number of runs.
    if [ -s "$file" ] && [ -n "$(tail -n 1 "$file")" ]; then printf '\n' >>"$file"; fi
    printf '%s\n%s%s\n' "$rules_open" "$body" "$rules_close" >>"$file"
  fi
  if [ "$before" != "$(cat "$file" 2>/dev/null || true)" ]; then echo "Rules wired into $file"; fi
}

strip_rules_block() {
  file=$1
  if [ ! -f "$file" ]; then return 0; fi
  if ! grep -qF "$rules_open" "$file"; then return 0; fi
  # Without the end line the strip would take every line after the block.
  if ! grep -qxF "$rules_close" "$file"; then
    echo "Left $file alone, its agent-skills block has no end line. Remove the block by hand." >&2
    return 1
  fi
  tmp="$file.agent-skills.tmp"
  # The callers run this under || where set -e is off, so each step checks its
  # own failure. A failed temp write would otherwise empty the file below.
  if ! awk -v s="$rules_open" -v e="$rules_close" '
    $0 == s { skip = 1; next }
    $0 == e { skip = 0; next }
    skip != 1 { print }
  ' "$file" >"$tmp"; then
    rm -f "$tmp" 2>/dev/null
    echo "Left $file alone, could not write $tmp." >&2
    return 1
  fi
  # Written through, so a CLAUDE.md that links into dotfiles stays a link.
  if ! cat "$tmp" >"$file"; then
    echo "Could not rewrite $file. Its text without the block is in $tmp." >&2
    return 1
  fi
  rm -f "$tmp"
  # Only the block was in the file, so the install made the file. A link
  # points at the person's own file, which stays.
  if [ ! -s "$file" ] && [ ! -L "$file" ]; then rm -f "$file"; fi
}

link_writing_rules() {
  mkdir -p "$HOME/.agents"
  for name in $rule_names; do
    make_link "$root/$name" "$HOME/.agents/$name"
  done

  old_ifs=$IFS
  IFS='
'
  for dir in $vscode_dirs; do
    [ -d "$dir" ] || continue
    mkdir -p "$dir/prompts"
    IFS=$old_ifs
    for name in $rule_names; do
      make_link "$root/$name" "$dir/prompts/$name"
    done
    IFS='
'
    echo "VS Code reads the rules from $dir/prompts"
  done
  IFS=$old_ifs

  append_rules_block "$claude_rules" claude
  append_rules_block "$codex_rules" codex
  append_rules_block "$kimi_rules" codex
  if [ -d "${opencode_rules%/*}" ] || command -v opencode >/dev/null 2>&1; then
    mkdir -p "${opencode_rules%/*}"
    append_rules_block "$opencode_rules" opencode
  fi
}

# Worktrees share hooks with the main clone and get deleted when done, so
# they get no hooks of their own.
git_hooks_path() {
  [ "$context_only" -eq 0 ] || return 1
  [ -d "$root/.git" ] || return 1
  git -C "$root" rev-parse --path-format=absolute --git-path hooks 2>/dev/null
}

install_relink_hooks() {
  dir=$(git_hooks_path) || return 0
  mkdir -p "$dir"
  quoted=$(printf '%s' "$root/install.sh" | sed "s/'/'\\''/g")
  for name in $hook_names; do
    file="$dir/$name"
    if [ -f "$file" ] && ! grep -qF "$hook_marker" "$file"; then
      echo "Left $file alone, it is someone else's. Run the install by hand after a pull."
      continue
    fi
    cat >"$file" <<EOF
#!/bin/sh
$hook_marker
# Relinks the skills into every agent once git has changed the files.
[ -z "\${AGENT_SKILLS_HOOK:-}" ] || exit 0
sh '$quoted' > /dev/null 2>&1 || true
EOF
    chmod +x "$file"
  done
}

# Node and mise on Windows read /c/... as C:c...
native() {
  case $(uname -s) in
    MINGW* | MSYS* | CYGWIN*) cygpath -w "$1" ;;
    *) printf '%s
' "$1" ;;
  esac
}

# A mise node shim stops on an untrusted mise.toml, as in a fresh clone.
# It trusts this repo's and skips the ones above it.
run_node() { # script args...
  (
    cd "$root"
    MISE_TRUSTED_CONFIG_PATHS=$(native "$root") MISE_CEILING_PATHS=$(native "$(dirname "$root")") node "$@"
  )
}

# Claude Code gets the time hook, the Chrome only hook, the archive block and
# the TODO.md reminder, and loads the mods in mods/, such as progress.
# Claude Code and Codex get allow rules for the cleanup of a merged worktree.
# Codex and Kimi Code get the time hook and the MCP servers of Claude Code.
# specs/claude-hooks.md and specs/any-agent.md map each piece.
agent_hooks() { # [--uninstall]
  [ "$context_only" -eq 0 ] || return 0
  if ! command -v node >/dev/null; then
    echo "skipped the agent hooks: install Node 24 and run this again" >&2
    return 0
  fi
  native_home=$(native "$HOME")
  if [ -d "$HOME/.claude" ]; then
    run_node claude/install-hooks.mts "$native_home/.claude/settings.json" "$@"
    run_node claude/install-mods.mts "$native_home/.claude/settings.json" "$@"
  fi
  run_node claude/install-permissions.mts "$native_home/.claude/settings.json" "$native_home/.codex/rules/agent-skills.rules" "$@"
  if [ -d "$HOME/.codex" ]; then
    run_node claude/install-hooks.mts "$native_home/.codex/hooks.json" agents/codex-hooks.json "$@"
  fi
  if [ -d "$HOME/.kimi-code" ]; then
    run_node agents/kimi-hooks.mts "$native_home/.kimi-code/config.toml" "$@"
  fi
  run_node agents/sync-mcp.mts "$native_home/.claude.json" "$native_home/.codex/config.toml" "$native_home/.kimi-code/mcp.json" "$@"
  # A Mac has no turn-voice.exe, so its Node twin speaks the end of a turn.
  # TURN_VOICE_LANG=en picks English. install.ps1 sets up the voice on Windows.
  if [ "$(uname -s)" = Darwin ]; then
    run_node hooks/turn-voice/install-mac.mts "$@"
  fi
  # A pull with new turn-voice sources rebuilds the exe, with the voices kept.
  case $(uname -s) in
    MINGW* | MSYS* | CYGWIN*)
      tv_exe="$HOME/.claude/hooks/turn-voice.exe"
      if [ "$uninstall" -eq 0 ] && [ -f "$tv_exe" ] &&
        [ -n "$(find "$root/hooks/turn-voice" -newer "$tv_exe" \( -name '*.cs' -o -name '*.py' -o -name '*.ps1' \) 2>/dev/null)" ]; then
        powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(native "$root/hooks/turn-voice/install.ps1")" >/dev/null 2>&1 ||
          echo "turn-voice: the rebuild failed, run hooks/turn-voice/install.ps1" >&2
      fi
      ;;
  esac
}

if [ "$uninstall" -eq 1 ]; then
  doomed=""
  listing=""
  # .[!.]* keeps the glob from matching .. and climbing out of $HOME.
  for parent in "$HOME"/.[!.]*/skills "$HOME"/.[!.]*/*/skills; do
    [ -d "$parent" ] || continue
    # Skip the source folder the agents link to, however its path is spelled.
    # shellcheck disable=SC3013 # dash, bash and busybox sh all have -ef
    if [ "$parent" -ef "$root/skills" ]; then continue; fi
    for dir in "$root"/skills/*/; do
      dir=${dir%/}
      target="$parent/${dir##*/}"
      # A link to this clone goes, and so does a broken link to a clone that
      # moved or was deleted. A real folder there is the user's.
      # shellcheck disable=SC3013
      if [ "$target" -ef "$dir" ] || { [ -L "$target" ] && [ ! -e "$target" ] &&
        case $(readlink "$target") in */skills/"${dir##*/}") true ;; *) false ;; esac } then
        doomed="$doomed$target
"
        listing="$listing$parent
"
      fi
    done
  done
  listing=$(printf '%s' "$listing" | sort -u)

  old_ifs=$IFS
  IFS='
'
  # A symlink, or a copy on Windows without Developer Mode.
  for dir in $vscode_dirs "$HOME/.agents"; do
    case $dir in "$HOME/.agents") ;; *) dir="$dir/prompts" ;; esac
    IFS=$old_ifs
    for name in $rule_names; do
      rules="$dir/$name"
      if [ -e "$rules" ] || [ -L "$rules" ]; then
        doomed="$doomed$rules
"
        listing="$listing
$rules"
      fi
    done
    IFS='
'
  done
  IFS=$old_ifs

  if dir=$(git_hooks_path); then
    for name in $hook_names; do
      if [ -f "$dir/$name" ] && grep -qF "$hook_marker" "$dir/$name"; then
        doomed="$doomed$dir/$name
"
        listing="$listing
$dir/$name"
      fi
    done
  fi

  rule_files=""
  for file in "$claude_rules" "$codex_rules" "$kimi_rules" "$opencode_rules"; do
    if [ -f "$file" ] && grep -qF "$rules_open" "$file"; then
      rule_files="$rule_files$file
"
      listing="$listing
$file (the rules block only)"
    fi
  done

  if [ -z "$doomed" ] && [ -z "$rule_files" ]; then
    agent_hooks --uninstall
    echo "nothing else to remove"
    exit 0
  fi

  echo "About to delete these skills from:"
  printf '%s\n' "$listing" | sed 's/^/  /'

  if [ "$yes" -ne 1 ]; then
    prompt_user 'Delete these? [y/N]: '
    case "$answer" in
      y | Y | yes | YES) ;;
      *)
        echo "left alone"
        # 3 tells install.ps1 the person said no, so it keeps the turn-voice hooks too.
        exit 3
        ;;
    esac
  fi

  old_ifs=$IFS
  IFS='
'
  # One rm for every link, with globbing off so a path can't expand.
  set -f
  # shellcheck disable=SC2086 # split on the newlines between paths
  [ -z "$doomed" ] || rm -rf -- $doomed
  set +f
  for file in $rule_files; do
    strip_rules_block "$file" || true
  done
  IFS=$old_ifs
  agent_hooks --uninstall
  echo "removed. The folder in $root is still there, delete it by hand if you want it gone."
  exit 0
fi

# With no --lang, a rerun by hand or by a hook reuses the last language.
if [ -z "$lang" ]; then
  for file in "$root"/skills/*/LANGUAGE.md; do
    if [ -f "$file" ]; then
      lang=$(head -n 1 "$file")
      break
    fi
  done
fi

if [ -z "$lang" ]; then
  prompt_user 'Language for the long review text [English]: '
  lang=$answer
fi
[ -n "$lang" ] || lang=English

# Any script works. A slash or a newline would break the file it lands in.
case "$lang" in
  */* | *'
'*)
    echo "a language name cannot hold a slash or a line break: $lang" >&2
    exit 1
    ;;
esac

for dir in "$root"/skills/*/; do
  printf '%s\n' "$lang" >"$dir/LANGUAGE.md"
done

linked=""
skipped=""
for agent in $agent_homes; do
  # Several agents read .agents, so it gets made even when missing.
  if [ "$agent" != ".agents" ] && [ ! -d "$HOME/$agent" ]; then
    continue
  fi
  mkdir -p "$HOME/$agent/skills"
  # Drop links to skills deleted from the repo. They point at no folder, or
  # at one with only the ignored LANGUAGE.md left.
  for target in "$HOME/$agent/skills"/*; do
    if [ -L "$target" ] && [ ! -f "$target/SKILL.md" ]; then
      case $(readlink "$target") in
        "$root"/skills/*) rm -f "$target" ;;
      esac
    fi
  done
  # The skills to link pile up in "$@", so one ln makes them all. Each
  # process costs 0.1 s to 0.5 s in Git Bash, times every skill and agent.
  set --
  for dir in "$root"/skills/*/; do
    dir=${dir%/}
    [ -f "$dir/SKILL.md" ] || continue
    target="$HOME/$agent/skills/${dir##*/}"
    # shellcheck disable=SC3013 # dash, bash and busybox sh all have -ef
    if [ "$target" -ef "$dir" ]; then continue; fi
    if [ -e "$target" ] && [ ! -L "$target" ]; then
      skipped="$skipped  $target
"
      continue
    fi
    if [ "$link_kind" = symlink ]; then
      set -- "$@" "$dir"
    else
      make_link "$dir" "$target"
    fi
  done
  # -n replaces an old link to a skill folder instead of linking inside it.
  if [ $# -gt 0 ]; then ln -sfn "$@" "$HOME/$agent/skills/"; fi
  linked="$linked $agent"
done

link_writing_rules
install_relink_hooks
agent_hooks

echo "Skills live in $root, report language $lang."
echo "Linked into:$linked"

if [ "$link_kind" = junction ]; then
  echo "Developer Mode is off, so the skill folders are junctions and the rules files are copies."
  echo "Run the install again after you edit a rules file, or turn on Developer Mode for real links."
fi

if [ -n "$skipped" ]; then
  printf 'Left alone, something real is already sitting there:\n%s' "$skipped"
fi
