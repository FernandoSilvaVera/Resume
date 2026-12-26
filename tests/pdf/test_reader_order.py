"""Reader output may vary in whitespace but must preserve page boundaries."""
from pathlib import Path
import runpy
import unittest

same_pages = runpy.run_path(str(Path(__file__).parents[2] / "tools/ci/pdf_readers.py"))["same_pages"]


class ReaderOrderTest(unittest.TestCase):
    def test_spacing_and_ligatures(self):
        self.assertTrue(same_pages("Proﬁle\nAlex Rivera\fWork\f", ["ProfileAlexRivera", "Work"]))

    def test_missing_reordered_or_moved_text(self):
        for output in ("AB\fD", "BA\fCD", "ABC\fD", "ABCD"):
            with self.subTest(output=output):
                self.assertFalse(same_pages(output, ["AB", "CD"]))
