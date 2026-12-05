#!/bin/sh
set -eu
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
src="$scratch/source"
mkdir -p "$src"
git ls-files -z | xargs -0 tar cf - | tar xf - -C "$src"
marker='<!-- agent-skills: writing rules -->'
end='<!-- agent-skills: end -->'
run_install() {
  HOME="$test_home" CODEX_HOME="$test_home/.codex" XDG_CONFIG_HOME="$config_home" sh "$src/install.sh" "$@" >"$scratch/install.log" 2>&1 || {
    cat "$scratch/install.log"
    return 1
  }
}

# A lone OpenCode install uses the shared skills without another mirror.
test_home="$scratch/home"
config_home="$test_home/.config"
rules="$config_home/opencode/AGENTS.md"
mkdir -p "${rules%/*}"
printf '# User rules\n\n%s\nstale\n%s\n' "$marker" "$end" >"$rules"
run_install --lang English
test -f "$test_home/.agents/skills/review/SKILL.md"
test ! -e "$config_home/opencode/skills"
test ! -e "$test_home/.claude"
test ! -e "$test_home/.codex"
grep -qx '# User rules' "$rules"
test 1 -eq "$(grep -cF "$marker" "$rules")"
for name in writing-style workflow code; do grep -qF "read ~/.agents/$name.instructions.md" "$rules"; done
if grep -q stale "$rules"; then exit 1; fi
cp "$rules" "$scratch/first"
run_install --lang English
cmp "$scratch/first" "$rules"
run_install --uninstall --yes
grep -qx '# User rules' "$rules"
if grep -qF "$marker" "$rules"; then exit 1; fi

# A command on PATH gets its first config directory when XDG is unset.
test_home="$scratch/command-home"
config_home=""
mkdir -p "$scratch/bin"
printf '#!/bin/sh\nexit 0\n' >"$scratch/bin/opencode"
chmod +x "$scratch/bin/opencode"
PATH="$scratch/bin:$PATH" run_install --lang English
test -f "$test_home/.config/opencode/AGENTS.md"
run_install --uninstall --yes
test ! -e "$test_home/.config/opencode/AGENTS.md"

# An XDG directory outside HOME is the only OpenCode target.
test_home="$scratch/xdg-home"
config_home="$scratch/custom config"
rules="$config_home/opencode/AGENTS.md"
mkdir -p "${rules%/*}"
run_install --lang English
test -f "$rules"
test ! -e "$test_home/.config/opencode/AGENTS.md"
run_install --uninstall --yes
test ! -e "$rules"

# Malformed managed text stays untouched during refresh and uninstall.
printf '%s\nkeep this\n# User suffix\n' "$marker" >"$rules"
cp "$rules" "$scratch/malformed"
if run_install --lang English; then exit 1; fi
cmp "$scratch/malformed" "$rules"
if run_install --uninstall --yes; then exit 1; fi
cmp "$scratch/malformed" "$rules"

# A user's symlink into dotfiles stays a link during both operations.
rm -f "$rules"
mkdir -p "$test_home/dotfiles"
printf '# External note\n' >"$test_home/dotfiles/AGENTS.md"
if MSYS=winsymlinks:nativestrict ln -s "$test_home/dotfiles/AGENTS.md" "$rules" 2>/dev/null; then
  run_install --lang English
  test -L "$rules"
  run_install --uninstall --yes
  test -L "$rules"
  grep -qx '# External note' "$rules"
fi
echo 'OpenCode install test passed'
