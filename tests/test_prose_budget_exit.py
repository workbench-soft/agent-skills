"""Regression tests for the prose budget command's exit status."""

import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from test_checks import budget


class ProseBudgetExitStatus(unittest.TestCase):
    def test_exact_limit_passes_and_one_extra_prose_line_fails(self):
        with tempfile.TemporaryDirectory() as root:
            for filename, limit in (("SKILL.md", 300), ("reference.md", 60)):
                path = Path(root, filename)
                for count in (limit, limit + 1):
                    with self.subTest(filename=filename, count=count):
                        path.write_text("prose\n" * count + "\n```text\nexample\n```\n", encoding="utf-8")
                        output = io.StringIO()
                        with contextlib.redirect_stdout(output):
                            status = budget.main([str(path)])
                        self.assertEqual(status, int(count > limit))
                        self.assertIn(f"{count:4d} / {limit}", output.getvalue())
                        self.assertEqual("OVER CAP" in output.getvalue(), count > limit)

    def test_over_limit_file_fails_even_if_other_files_pass(self):
        with tempfile.TemporaryDirectory() as root:
            skill = Path(root, "SKILL.md")
            reference = Path(root, "reference.md")
            skill.write_text("prose\n" * 301, encoding="utf-8")
            reference.write_text("prose\n" * 60, encoding="utf-8")
            for paths in ([skill, reference], [reference, skill]):
                with self.subTest(paths=paths):
                    output = io.StringIO()
                    with contextlib.redirect_stdout(output):
                        status = budget.main([str(path) for path in paths])
                    self.assertEqual(status, 1)
                    self.assertIn(str(skill), output.getvalue())
                    self.assertIn(str(reference), output.getvalue())
                    self.assertEqual(output.getvalue().count("OVER CAP"), 1)
