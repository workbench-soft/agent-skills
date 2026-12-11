"""Tests for the repo checks in scripts/.

mise x -- python -m unittest discover -s tests
"""

import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent / "scripts"


def load(name: str):
    # The scripts have dashes in their names, so a plain import can't reach them.
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), SCRIPTS / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


budget = load("check-prose-budget")
skills = load("check-skills")


class ProseBudget(unittest.TestCase):
    def test_fence_lines_are_free(self):
        self.assertEqual(budget.count_prose_lines("a\n\n```sh\nx\ny\n```\nb\n"), 2)

    def test_fence_inside_a_list_item_is_free(self):
        self.assertEqual(budget.count_prose_lines("- a\n  ```markdown\n  x\n  ```\n"), 1)

    def test_longer_closing_fence_restores_prose(self):
        self.assertEqual(budget.count_prose_lines("a\n```sh\nx\n````\nb\n"), 2)

    def test_inner_markers_do_not_change_the_active_fence(self):
        text = "a\n````markdown\n```\n~~~\n````text\nx\n````\nb\n"
        self.assertEqual(budget.count_prose_lines(text), 2)

    def test_tilde_fence_is_free(self):
        self.assertEqual(budget.count_prose_lines("a\n~~~sh\n```\nx\n~~~~\nb\n"), 2)

    def test_invalid_backtick_opener_is_prose(self):
        self.assertEqual(budget.count_prose_lines("a\n```bad`info\nb\n"), 3)


class DescriptionBudget(unittest.TestCase):
    def test_description_length_boundary(self):
        with tempfile.TemporaryDirectory() as root:
            skill = Path(root, "example", "SKILL.md")
            skill.parent.mkdir()
            for length in (479, 480, 481):
                for quote in ("", "'", '"'):
                    with self.subTest(length=length, quote=quote):
                        description = quote + "a" * length + quote
                        skill.write_text(
                            f"---\nname: example\ndescription: {description}\n---\n",
                            encoding="utf-8",
                        )
                        errors = skills.check_frontmatter(skill)
                        if length <= 480:
                            self.assertEqual(errors, [])
                        else:
                            self.assertEqual(errors, [f"{skill}: description over 480 characters"])


class RepoSkillCopies(unittest.TestCase):
    def test_a_stale_copy_fails(self):
        with tempfile.TemporaryDirectory() as root:
            source, copy = Path(root, "agents"), Path(root, "claude")
            for folder, text in ((source, "new"), (copy, "old")):
                (folder / "add-skill").mkdir(parents=True)
                (folder / "add-skill" / "SKILL.md").write_text(text)
            self.assertEqual(len(skills.check_repo_skill_copies(source, copy)), 1)
            (copy / "add-skill" / "SKILL.md").write_text("new")
            self.assertEqual(skills.check_repo_skill_copies(source, copy), [])

    def test_missing_or_extra_copy_fails(self):
        for side in ("agents", "claude"):
            with self.subTest(side=side), tempfile.TemporaryDirectory() as root:
                source, copy = Path(root, "agents"), Path(root, "claude")
                skill = Path(root, side, "orphan", "SKILL.md")
                skill.parent.mkdir(parents=True)
                skill.write_text("orphan", encoding="utf-8")
                errors = skills.check_repo_skill_copies(source, copy)
                self.assertEqual(len(errors), 1)
                self.assertIn("orphan", errors[0])


if __name__ == "__main__":
    unittest.main()
