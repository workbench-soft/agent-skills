#!/usr/bin/env python3
"""Print a labelled icon picker for the chat widget."""

import argparse
import html
import sys
from pathlib import Path

from picker_assets import SCRIPT, STYLE
from picker_svg import symbol, use
from preview import TITLE, drafts_in, newest

CHIPS = (("#ffffff", "#e4e4e7"), ("#1f1f23", "#1f1f23"))


def card(number: str, style: str, idea: str, big: str, small: str) -> str:
    chips = "".join(
        f'<span class="ip-chip" style="background: {bg}; border: 0.5px solid {edge};">'
        f"{use(small, 32)}{use(small, 16)}</span>"
        for bg, edge in CHIPS
    )
    return (
        f'<button type="button" class="ip-card" aria-pressed="false" '
        f'data-num="{html.escape(number)}" data-style="{html.escape(style)}">'
        f'<span style="display: block; text-align: center;">{use(big, 96)}</span>'
        f'<span class="ip-chips">{chips}</span>'
        f'<p class="ip-name">{html.escape(number)}. {html.escape(style)}</p>'
        f'<p class="ip-idea">{html.escape(idea)}</p></button>'
    )


def widget(folder: Path) -> str:
    drafts = drafts_in(folder)
    if not drafts:
        sys.exit(f"no SVG drafts in {folder}")
    symbols, cards = [], []
    for svg in drafts:
        number, _, style = svg.stem.partition("-")
        style = style.replace("-", " ")
        found = TITLE.search(svg.read_text(encoding="utf-8"))
        idea = found.group(1).strip() if found else ""
        # The title reads "Style: idea". The card already names the style.
        idea = idea.split(":", 1)[1].strip() if ":" in idea else idea
        big = f"i{number}"
        symbols.append(symbol(svg, big))
        small_file = svg.with_name(f"{svg.stem}-small.svg")
        small = big
        if small_file.exists():
            small = f"i{number}s"
            symbols.append(symbol(small_file, small))
        cards.append(card(number, style, idea, big, small))
    # A display:none sprite drops its gradients in Chrome, so it hides by size.
    sprite = '<svg width="0" height="0" style="position: absolute;" aria-hidden="true">' + "".join(symbols) + "</svg>"
    return "\n".join(
        [
            STYLE,
            f'<h2 class="sr-only">{len(drafts)} icon drafts to pick from, each in its own style.</h2>',
            sprite,
            '<div class="ip-grid">',
            *cards,
            "</div>",
            '<div style="padding: 1rem 0;">',
            '<label for="ip-note" style="display: block; margin-bottom: 6px;">What would you like to change?</label>',
            '<p id="ip-note-help" style="margin: 0 0 6px; color: var(--text-secondary);">For example: bolder outline or warmer colours.</p>',
            '<textarea aria-describedby="ip-note-help" id="ip-note" rows="2" style="width: 100%; box-sizing: border-box;" placeholder="Bolder outline, warmer colours"></textarea>',
            '<p id="ip-error" role="alert" style="font-size: 13px; color: var(--text-danger); margin: 4px 0 0; min-height: 18px;"></p>',
            '<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px;">',
            '<button type="button" id="ip-use">Use this icon ↗</button>',
            '<button type="button" id="ip-redo">Redo this one ↗</button>',
            '<button type="button" id="ip-new">Draw 10 new styles ↗</button>',
            "</div></div>",
            SCRIPT,
        ]
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("dir", nargs="?", type=Path)
    args = parser.parse_args()
    folder = args.dir or newest(Path("design/icons"))
    sys.stdout.reconfigure(encoding="utf-8")
    print(widget(folder))


if __name__ == "__main__":
    main()
