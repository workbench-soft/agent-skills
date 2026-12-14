"""Regression tests for relative links in skill documentation."""

import tempfile
import unittest
from pathlib import Path

from test_checks import skills


class SkillLinkChecks(unittest.TestCase):
    def test_relative_markdown_link_with_fragment(self):
        with tempfile.TemporaryDirectory() as root:
            page = Path(root, "SKILL.md")
            target = Path(root, "references", "guide.md")
            target.parent.mkdir()
            target.write_text("# Setup\n", encoding="utf-8")
            page.write_text("[Guide](references/guide.md#setup)\n", encoding="utf-8")
            self.assertEqual(skills.check_links(page), [])
            target.unlink()
            self.assertEqual(skills.check_links(page), [f"{page}: missing references/guide.md"])

    def test_external_and_fenced_example_links_are_ignored(self):
        with tempfile.TemporaryDirectory() as root:
            page = Path(root, "SKILL.md")
            page.write_text(
                "[External](https://example.com/missing.md)\n"
                "```markdown\n"
                "[Example](docs/example.md)\n"
                "```\n"
                "[Local](missing.md)\n",
                encoding="utf-8",
            )
            self.assertEqual(skills.check_links(page), [f"{page}: missing missing.md"])

    def test_named_reference_in_skill_code_span_is_checked(self):
        with tempfile.TemporaryDirectory() as root:
            page = Path(root, "SKILL.md")
            page.write_text("Read `references/guide.md`.\n", encoding="utf-8")
            self.assertEqual(skills.check_links(page), [f"{page}: missing references/guide.md"])
