"""Cross-check Chromium downloads without logging personal text."""
from collections import Counter
from io import StringIO
import logging
from pathlib import Path
import subprocess
import unicodedata

import pymupdf as pdf
from pdfminer.high_level import extract_text, extract_text_to_fp


def normalize(text):
    return "".join(unicodedata.normalize("NFKC", text).split())


def poppler(path, *options):
    return subprocess.check_output(
        ["pdftotext", "-enc", "UTF-8", *options, str(path.resolve()), "-"],
        encoding="utf-8", timeout=60,
    )


def content_order(path):
    # PDFMiner's high-level extract_text() enables layout even with laparams=None.
    output = StringIO()
    with path.open("rb") as source:
        extract_text_to_fp(source, output, laparams=None)
    return {"Poppler RAW": poppler(path, "-raw"), "PDFMiner stream": output.getvalue()}


def same_pages(text, reference):
    pages = text.removesuffix("\f").split("\f")
    return [normalize(page) for page in pages] == reference


def check_readers(files, headings=()):
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    warnings = Counter()
    for number, filename in enumerate(files, 1):
        path = Path(filename)
        with pdf.open(path) as doc:
            pages = [page.get_text() for page in doc]
            reference = [normalize(page) for page in pages]
        for reader, text in content_order(path).items():
            if not same_pages(text, reference):
                raise ValueError(f"Download {number}: {reader} content order differs from PyMuPDF")
            for heading in headings:
                if text.count(heading) != sum(page.count(heading) for page in pages):
                    raise ValueError(f"Download {number}: {reader} heading spacing differs")
        for reader, text in (("Poppler", poppler(path)), ("PDFMiner", extract_text(path))):
            if not same_pages(text, reference):
                warnings[reader] += 1
    print(f"Content order matches across three readers for {len(files)} downloads.")
    for reader, count in warnings.items():
        print(f"Warning: {reader} default layout differs on {count}/{len(files)} downloads.")
