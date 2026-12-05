"""Keep SVG identifiers unique inside a shared picker."""

import re
import sys
from pathlib import Path

ROOT = re.compile(r"<svg\b([^>]*)>(.*)</svg>", re.DOTALL)
VIEWBOX = re.compile(r'viewBox="([^"]+)"')
ID = re.compile(r'\bid="([^"]+)"')
PROLOG = re.compile(r"<\?xml.*?\?>|<!DOCTYPE.*?>|<!--.*?-->|<title>.*?</title>", re.DOTALL)


def symbol(svg: Path, symbol_id: str) -> str:
    """Turn one SVG file into a <symbol> whose ids can't clash with the others."""
    text = PROLOG.sub("", svg.read_text(encoding="utf-8"))
    found = ROOT.search(text)
    if not found:
        sys.exit(f"{svg}: no <svg> root")
    attrs, body = found.groups()
    box = VIEWBOX.search(attrs)
    view = box.group(1) if box else "0 0 256 256"
    for old in set(ID.findall(body)):
        new = f"{symbol_id}-{old}"
        escaped = re.escape(old)
        body = re.sub(rf'\bid="{escaped}"', f'id="{new}"', body)
        body = re.sub(rf"url\(\s*#{escaped}\s*\)", f"url(#{new})", body)
        body = re.sub(rf'href="#{escaped}"', f'href="#{new}"', body)
    return f'<symbol id="{symbol_id}" viewBox="{view}">{body.strip()}</symbol>'


def use(symbol_id: str, size: int) -> str:
    return f'<svg width="{size}" height="{size}" aria-hidden="true"><use href="#{symbol_id}"/></svg>'
