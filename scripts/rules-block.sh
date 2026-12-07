#!/bin/sh
# Sourced by install.sh; a managed block has exactly one ordered marker pair.
: "${rules_open:?}" "${rules_close:?}"

validate_rules_block() {
  [ -f "$1" ] || return 0
  if ! awk -v start="$rules_open" -v end="$rules_close" '
    { line = $0; sub(/\r$/, "", line) }
    line == start { if (opened || closed) bad = 1; opened++ }
    line == end { if (opened != 1 || closed) bad = 1; closed++ }
    END { exit (bad || opened != closed || opened > 1 || closed > 1) ? 1 : 0 }
  ' "$1"; then
    echo "Left $1 alone: malformed agent-skills rules block; expected one opening marker followed by one closing marker." >&2
    return 1
  fi
}

has_rules_block() {
  [ -f "$1" ] && awk -v start="$rules_open" '
    { line = $0; sub(/\r$/, "", line); if (line == start) found = 1 }
    END { exit found ? 0 : 1 }
  ' "$1"
}

render_rules_block() {
  render_cr=$(printf '\r')
  render_inside=0
  render_replacement=${2:-}
  # Shell read/printf avoids native awk text-mode conversion on Windows.
  while
    render_line=
    render_newline=1
    IFS= read -r render_line || render_newline=0
    [ "$render_newline" -eq 1 ] || [ -n "$render_line" ]
  do
    case "${render_line%"$render_cr"}" in
      "$rules_open")
        render_inside=1
        if [ -n "$render_replacement" ]; then cat "$render_replacement" || return 1; fi
        ;;
      "$rules_close") render_inside=0 ;;
      *)
        [ "$render_inside" -eq 0 ] || continue
        printf '%s' "$render_line" || return 1
        if [ "$render_newline" -eq 1 ]; then printf '\n' || return 1; fi
        ;;
    esac
  done <"$1"
}

# Only emit fixed rule names, so native awk never rewrites user text.
missing_rule_names() {
  : "${rule_names:?}"
  if [ ! -f "$1" ]; then
    for missing_name in $rule_names; do
      printf '%s\n' "$missing_name"
    done
    return
  fi
  LC_ALL=C awk -v start="$rules_open" -v end="$rules_close" -v names="$rule_names" '
    BEGIN { count = split(names, rule, " ") }
    { line = $0; sub(/\r$/, "", line) }
    line == start { inside = 1; next }
    line == end { inside = 0; next }
    !inside { for (i = 1; i <= count; i++) if (index(line, rule[i])) found[i] = 1 }
    END { for (i = 1; i <= count; i++) if (!found[i]) print rule[i] }
  ' "$1"
}

rewrite_rules_block() {
  block_file=$1
  validate_rules_block "$block_file" || return 1
  has_rules_block "$block_file" || return 0
  block_tmp="$block_file.agent-skills.tmp"
  if ! render_rules_block "$block_file" "${2:-}" >"$block_tmp"; then
    rm -f "$block_tmp" 2>/dev/null
    echo "Left $block_file alone, could not write $block_tmp." >&2
    return 1
  fi
  # Write through the original path so a user's link to dotfiles remains a link.
  if ! cat "$block_tmp" >"$block_file"; then
    echo "Could not rewrite $block_file. Its text without the block is in $block_tmp." >&2
    return 1
  fi
  rm -f "$block_tmp"
  if [ ! -s "$block_file" ] && [ ! -L "$block_file" ]; then rm -f "$block_file"; fi
}

strip_rules_block() { rewrite_rules_block "$1"; }
