"""Add calendar tooltips to a Chrome PDF using PyMuPDF."""
from collections import Counter
from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
import sys

import pymupdf as pdf

MONTHS = ("enero", "febrero", "marzo", "abril", "mayo", "junio",
          "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre")


class Calendar(HTMLParser):
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "html":
            self.language = data.get("lang", "es")
        if data.get("class") == "calendar-grid":
            self.start = date.fromisoformat(data["data-start"])
            self.counts = [int(value) for value in data["data-counts"].split()]


def cells(page, count):
    # Chrome preserves rounded SVG cells as vector paths.
    # Exclude the five smaller legend swatches.
    boxes = [path["rect"] for path in page.get_drawings()
             if path["type"] == "f" and 4 < path["rect"].width < 7
             and abs(path["rect"].height - path["rect"].width) < 0.1]
    # Cell width varies by layout.
    sizes = Counter(round(r.width, 2) for r in boxes)
    boxes = [r for r in boxes if sizes[round(r.width, 2)] == count]
    boxes.sort(key=lambda rect: (round(rect.x0), rect.y0))
    if len(boxes) != count:
        raise ValueError(f"Expected {count} days, found {len(boxes)}")
    pitch = boxes[0].width * 10 / 8
    pitch_y = boxes[0].height * 10 / 8
    for i, box in enumerate(boxes):
        dx = box.x0 - boxes[0].x0 - (i // 7) * pitch
        dy = box.y0 - boxes[0].y0 - (i % 7) * pitch_y
        if abs(dx) > 0.5 or abs(dy) > 0.5:
            raise ValueError(f"Unexpected position for day {i}")
    return boxes


def add_tooltips(source, output, html):
    calendar = Calendar()
    calendar.feed(html.read_text(encoding="utf-8"))
    with pdf.open(source) as document:
        page = document[0]
        if page.first_widget:
            raise ValueError("Expected an original PDF without fields")
        for i, box in enumerate(cells(page, len(calendar.counts))):
            day = calendar.start + timedelta(days=i)
            n = calendar.counts[i]
            unit = "contribución" if n == 1 else "contribuciones"
            widget = pdf.Widget()
            widget.field_type = pdf.PDF_WIDGET_TYPE_TEXT
            widget.field_flags = pdf.PDF_FIELD_IS_READ_ONLY
            widget.field_name = f"dia-{day}"
            widget.field_label = f"{day.day} de {MONTHS[day.month-1]} de {day.year} · {n} {unit}"
            if calendar.language == "en":
                unit = "contribution" if n == 1 else "contributions"
                widget.field_label = f"{day.isoformat()} · {n} {unit}"
            widget.border_width = 0
            widget.rect = box
            annotation = page.add_widget(widget)
            annotation.set_flags(0)  # Solo en pantalla. El gráfico original sigue impreso.
        document.save(output, garbage=4, deflate=True, use_objstms=1)


if __name__ == "__main__":
    add_tooltips(*(Path(arg) for arg in sys.argv[1:]))
