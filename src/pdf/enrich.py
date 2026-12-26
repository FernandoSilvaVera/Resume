"""Preserve heading spaces and add public source metadata, icon credits and calendar tooltips to a Chrome PDF using PyMuPDF."""
from datetime import date, timedelta
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from xml.sax.saxutils import escape

import pymupdf as pdf

MONTHS = ("enero", "febrero", "marzo", "abril", "mayo", "junio",
          "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre")


class Presentation(HTMLParser):
    def __init__(self):
        super().__init__()
        self.credits = []
        self.counts = []
        self.markdown = None
        self.related = []
        self.headings = set()
        self.heading_tag = None

    def handle_data(self, data):
        if self.heading_tag and " " in data.strip():
            self.headings.add(data.strip())

    def handle_endtag(self, tag):
        if tag == self.heading_tag:
            self.heading_tag = None

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag in ("h1", "h2", "h3", "b") or data.get("class") in ("role", "company-name", "institution"):
            self.heading_tag = tag
        if tag == "link" and data.get("href"):
            if data.get("rel") == "alternate" and data.get("type") == "text/markdown":
                self.markdown = data["href"]
            if data.get("rel") in ("canonical", "describedby"):
                self.related.append(data["href"])
        if tag == "meta" and data.get("name") == "dcterms.source" and data.get("content"):
            self.related.append(data["content"])
        if tag == "symbol" and data.get("data-credit"):
            self.credits.append(data["data-credit"])
        if tag == "html":
            self.language = data.get("lang", "es")
        if data.get("class") == "calendar-grid":
            self.start = date.fromisoformat(data["data-start"])
            self.counts = [int(value) for value in data["data-counts"].split()]


def mark_headings(page, headings):
    """Wrap complete Chromium heading runs without repainting or replacing their tags."""
    streams = page.get_contents()
    if not headings or len(streams) != 1:
        return
    content = page.read_contents()
    runs = list(re.finditer(rb"^BT\n.*?^ET$", content, re.M | re.S))
    traces = page.get_texttrace()
    # Chromium selects a font for each traced span. Skip unknown stream layouts.
    if sum(run[0].count(b" Tf") for run in runs) != len(traces):
        return
    index = 0
    edits = []
    for run in runs:
        end = index + run[0].count(b" Tf")
        label = "".join(chr(c[0]) for span in traces[index:end] for c in span["chars"])
        index = end
        if label.strip() not in headings or b"/ActualText" in run[0] or run[0].count(b" Tj") != len(label):
            continue
        encoded = label.encode("utf-16be").hex().encode("ascii")
        edits.append((run, b"/Span <</ActualText <FEFF" + encoded + b">>> BDC\n"))
    for run, prefix in reversed(edits):
        content = content[:run.start()] + prefix + run[0] + b"\nEMC" + content[run.end():]
    if edits:
        page.parent.update_stream(streams[0], content)


def cells(page, count):
    # Locate the SVG grid by its weekday axis. Icons and legend swatches can
    # have the same size and frequency as a short run of contribution cells.
    words = page.get_text("words")
    candidates = [item["rect"] for item in page.get_drawings()
                  if item["type"] == "f" and 4 < item["rect"].width < 7
                  and abs(item["rect"].height - item["rect"].width) < 0.1]
    for first in words:
        if first[4] not in ("Mon", "Lun"):
            continue
        for last in words:
            if last[4] not in ("Fri", "Vie") or abs(first[2] - last[2]) > 1:
                continue
            pitch = (last[1] - first[1]) / 4
            if not 5 < pitch < 9:
                continue
            # The first day's center is one column right and one row above Monday.
            x = first[2] + pitch
            y = (first[1] + first[3]) / 2 - pitch
            grid = {}
            for box in candidates:
                if abs(box.width - pitch * 0.8) > 0.2:
                    continue
                col = ((box.x0 + box.x1) / 2 - x) / pitch
                row = ((box.y0 + box.y1) / 2 - y) / pitch
                if abs(col - round(col)) > 0.2 or abs(row - round(row)) > 0.2:
                    continue
                if 0 <= round(row) < 7 and round(col) >= 0:
                    grid[round(col) * 7 + round(row)] = box
            if set(grid) == set(range(count)):
                return [grid[i] for i in range(count)]
    raise ValueError(f"Could not locate the {count} calendar days")


def add_tooltips(page, calendar):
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
        annotation.set_flags(0)  # Screen only. Keep the original artwork for print.


def source_xmp(markdown, related):
    items = "".join(f"<rdf:li>{escape(url)}</rdf:li>" for url in related)
    relations = f"<dc:relation><rdf:Bag>{items}</rdf:Bag></dc:relation>" if items else ""
    return (
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">'
        f'<dc:source>{escape(markdown)}</dc:source>{relations}'
        '</rdf:Description></rdf:RDF></x:xmpmeta>'
    )


def enrich(source, output, html):
    presentation = Presentation()
    presentation.feed(html.read_text(encoding="utf-8"))
    with pdf.open(source) as document:
        if presentation.markdown:
            document.set_xml_metadata(source_xmp(presentation.markdown, presentation.related))
        if presentation.credits or presentation.markdown:
            metadata = document.metadata
            metadata["subject"] = "\n".join(filter(None, [metadata.get("subject"), presentation.markdown, *presentation.credits]))
            document.set_metadata(metadata)
        for page in document:
            mark_headings(page, presentation.headings)
        if presentation.counts:
            add_tooltips(document[0], presentation)
        document.save(output, garbage=4, deflate=True, use_objstms=1)


if __name__ == "__main__":
    enrich(*(Path(arg) for arg in sys.argv[1:]))
