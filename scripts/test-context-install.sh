#!/bin/sh
set -eu
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
src="$scratch/source"
test_home="$scratch/home"
mkdir -p "$src" "$test_home/.claude" "$test_home/.codex" "$test_home/.kimi-code"
git ls-files -z | xargs -0 tar cf - | tar xf - -C "$src"
git -C "$src" init -q
printf 'existing hook\n' >"$src/.git/hooks/post-merge"
for file in .claude/settings.json .claude.json .codex/config.toml .codex/hooks.json .kimi-code/config.toml; do
  printf 'Leave this file exactly as supplied.\n' >"$test_home/$file"
done
run_install() {
  HOME="$test_home" CODEX_HOME="${test_codex_home:-$test_home/.codex}" XDG_CONFIG_HOME="$test_home/.config" sh "$src/install.sh" --context-only "$@" >"$scratch/install.log" 2>&1 || {
    cat "$scratch/install.log"
    return 1
  }
}
run_install --lang English
test -f "$test_home/.agents/skills/review/SKILL.md"
grep -qF 'code.instructions.md' "$test_home/.codex/AGENTS.md"
run_install --uninstall --yes
test ! -e "$test_home/.agents/skills/review"
for file in .claude/settings.json .claude.json .codex/config.toml .codex/hooks.json .kimi-code/config.toml; do
  grep -qxF 'Leave this file exactly as supplied.' "$test_home/$file"
done
grep -qxF 'existing hook' "$src/.git/hooks/post-merge"
test ! -e "$src/.git/hooks/post-checkout"
test ! -e "$src/.git/hooks/post-rewrite"
test ! -e "$test_home/.codex/rules"
test ! -e "$test_home/.claude/hooks"

# A custom Codex home gets instructions without a second skill catalog.
test_home="$scratch/custom-home"
test_codex_home="$scratch/custom codex"
mkdir -p "$test_codex_home"
printf '# Personal Codex rule\n' >"$test_codex_home/AGENTS.md"
run_install --lang English
grep -qF 'code.instructions.md' "$test_codex_home/AGENTS.md"
test -f "$test_home/.agents/skills/review/SKILL.md"
test ! -e "$test_home/.codex"
run_install --uninstall --yes
grep -qx '# Personal Codex rule' "$test_codex_home/AGENTS.md"
echo 'Context-only install test passed'
