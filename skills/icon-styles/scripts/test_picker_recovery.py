"""The generated note field retains its visible purpose while typing."""

import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path

from picker_widget import widget


class Fields(HTMLParser):
    def __init__(self):
        super().__init__()
        self.labels = []
        self.notes = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "label":
            self.labels.append(attributes)
        if tag == "textarea":
            self.notes.append(attributes)


class PickerRecoveryTest(unittest.TestCase):
    def test_note_has_associated_visible_label_and_persistent_help(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "01-example.svg").write_text(
                '<svg viewBox="0 0 32 32"><title>Example: a circle</title><circle r="4"/></svg>',
                encoding="utf-8",
            )
            document = widget(folder)
        fields = Fields()
        fields.feed(document)
        self.assertIn({"for": "ip-note", "style": "display: block; margin-bottom: 6px;"}, fields.labels)
        self.assertEqual(fields.notes[0]["aria-describedby"], "ip-note-help")
        self.assertIn("What would you like to change?", document)
        self.assertIn("Your note is kept. Try again.", document)


if __name__ == "__main__":
    unittest.main()
