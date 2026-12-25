"""Check credits in a PDF without a contribution calendar."""
from pathlib import Path
import runpy
import tempfile
import unittest

import pymupdf as pdf

enrich = runpy.run_path(str(Path(__file__).parents[2] / "src/pdf/enrich.py"))["enrich"]


class CreditsTest(unittest.TestCase):
    def test_credit_without_calendar(self):
        with tempfile.TemporaryDirectory() as folder:
            source, output, html = [Path(folder, name) for name in ("in.pdf", "out.pdf", "index.html")]
            html.write_text('<svg><symbol data-credit="A &amp; B"></symbol></svg>', encoding="utf-8")
            with pdf.open() as document:
                document.new_page()
                document.set_metadata({"subject": "Original", "title": "Sample"})
                document.save(source)
            enrich(source, output, html)
            with pdf.open(output) as document:
                self.assertEqual(document.metadata["subject"], "Original\nA & B")
                self.assertEqual(document.metadata["title"], "Sample")
                self.assertFalse(document.get_xml_metadata())
                self.assertIsNone(document[0].first_widget)

    def test_public_source_without_credits_or_calendar(self):
        with tempfile.TemporaryDirectory() as folder:
            source, output, html = [Path(folder, name) for name in ("in.pdf", "out.pdf", "index.html")]
            html.write_text('<link rel="alternate" type="text/markdown" href="https://example.org/A&amp;B.md">')
            with pdf.open() as document:
                document.new_page()
                document.save(source)
            enrich(source, output, html)
            with pdf.open(output) as document:
                self.assertIn("https://example.org/A&B.md", document.metadata["subject"])
                self.assertIn("https://example.org/A&amp;B.md", document.get_xml_metadata())
                self.assertEqual(document.embfile_count(), 0)
