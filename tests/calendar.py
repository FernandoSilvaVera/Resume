"""Check calendar geometry with synthetic cells, icons and a five-swatch legend."""
from pathlib import Path
import runpy
import unittest

import pymupdf as pdf

cells = runpy.run_path(str(Path(__file__).parents[1] / "src/pdf/pdf-calendar.py"))["cells"]


class Page:
    def __init__(self, count):
        self.days = [pdf.Rect(x, y, x + 5.6, y + 5.6)
                     for x, y in ((104.2 + i // 7 * 7, 40.2 + i % 7 * 7)
                                  for i in range(count))]

    def get_text(self, mode):
        return [(80, 46, 100, 54, "Mon"), (80, 74, 100, 82, "Fri")]

    def get_drawings(self):
        icons = [pdf.Rect(20, 200, 25.3, 205.3)]
        legend = [pdf.Rect(x, 100, x + 5.6, 105.6) for x in range(330, 365, 7)]
        return [{"type": "f", "rect": r} for r in icons + legend + self.days[::-1]]


class CalendarTest(unittest.TestCase):
    def test_cells(self):
        for count in (1, 5, 7, 8, 369, 371):
            with self.subTest(count=count):
                page = Page(count)
                self.assertEqual(cells(page, count), page.days)

    def test_missing_cell(self):
        with self.assertRaises(ValueError):
            cells(Page(4), 5)


if __name__ == "__main__":
    unittest.main()
