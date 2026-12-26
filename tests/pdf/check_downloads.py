"""Check actual PDF contents rather than inferring them from the DOM."""
import json
import re
import runpy
from pathlib import Path
import sys
from xml.etree import ElementTree
import pymupdf as pdf


HEADINGS = ("Alex Rivera", "Software Developer", "Web applications", "Work experience",
            "Atlas Example", "Test entry 0", "Personal projects", "Accessible routes")


def check_initials(page, filename):
    # The fixture has a portrait fallback (AR) and an Atlas Example badge (AE).
    if any(word[4] in {"AR", "AE"} for word in page.get_text("words")):
        raise ValueError(f"{filename}: decorative initials leaked into selectable text")


def check_articles(doc, filename, expected):
    # Chromium maps each article and its two role groups to Art > Div, Div.
    articles = [i for i in range(1, doc.xref_length()) if doc.xref_get_key(i, "S")[1] == "/Art"]
    if len(articles) != expected:
        raise ValueError(f"{filename}: expected {expected} tagged articles")
    for article in articles:
        children = re.findall(r"(\d+) 0 R", doc.xref_get_key(article, "K")[1])
        if [doc.xref_get_key(int(i), "S")[1] for i in children] != ["/Div", "/Div"]:
            raise ValueError(f"{filename}: missing employer or work group in article {article}")


def check_reading_order(text, page, filename, wide):
    if page == 0 and not text.startswith("alexrivera"):
        raise ValueError(f"{filename}: profile must precede the sidebar")
    if page == 0 and ("atlasexample" not in text or "testentry0" not in text):
        raise ValueError(f"{filename}: first job missing on page 1")
    if not wide and "testentry" in text:
        for label in ("contact", "technologies"):
            if label in text and text.index(label) < text.rfind("javascriptreactsqlgit"):
                raise ValueError(f"{filename}: sidebar interrupts work on page {page + 1}")
    if text.count("atlasexample") != text.count("testentry"):
        raise ValueError(f"{filename}: separated employer and role on page {page + 1}")
    for block in text.split("atlasexample")[1:]:
        fields, end, _ = block.partition("javascriptreactsqlgit")
        # The sector also occurs in the description. Compact prints it last.
        if not end or fields.count("webapplication") != 2 or fields.count("testentry") != 1:
            raise ValueError(f"{filename}: split experience on page {page + 1}")
        if "2023–present" not in fields or fields.find("combinedbookings") < fields.index("testentry"):
            raise ValueError(f"{filename}: incomplete experience on page {page + 1}")


def check(filename, entry_count, wide):
    with pdf.open(filename) as doc:
        if doc.xref_get_key(doc.pdf_catalog(), "StructTreeRoot")[0] != "xref":
            raise ValueError(f"{filename}: missing tagged PDF structure")
        # The long fixture includes one personal project after the jobs.
        check_articles(doc, filename, entry_count + 1)
        if "Git by Jason Long" not in doc.metadata["subject"]:
            raise ValueError(f"{filename}: missing Git credit")
        xml = ElementTree.fromstring(doc.get_xml_metadata())
        source = xml.findtext(".//{http://purl.org/dc/elements/1.1/}source")
        if source != "https://cv.example.org/CV.md" or source not in doc.metadata["subject"]:
            raise ValueError(f"{filename}: missing public source")
        relations = {node.text for node in xml.findall(".//{*}li")}
        if relations != {"https://cv.example.org/", "https://cv.example.org/llms.txt", "https://example.org/repo"}:
            raise ValueError(f"{filename}: unexpected related links")
        if len(doc) < 2:
            raise ValueError(f"{filename}: fixture did not span multiple pages")
        entries, labels, links = [], [], set()
        studies = 0
        for page in doc:
            if abs(page.rect.width - 595.28) > 2 or abs(page.rect.height - 841.89) > 2:
                raise ValueError(f"{filename}: page {page.number + 1} is not A4")
            text = page.get_text()
            stream = page.read_contents()
            for heading in HEADINGS:
                if heading in text:
                    replacement = b"/ActualText <FEFF" + heading.encode("utf-16be").hex().encode()
                    if replacement not in stream:
                        raise ValueError(f"{filename}: missing replacement text for {heading}")
            check_initials(page, filename)
            if "CV for AI agents" in text or (page.number == 0 and "cv.example.org" not in text):
                raise ValueError(f"{filename}: unexpected print contact")
            normalized = re.sub(r"\s+", "", text).casefold()
            check_reading_order(normalized, page.number, filename, wide)
            studies += normalized.count("examplecollegesep2018–jun2020")
            if page.number == 0 and not all(s in text for s in ("Orchestration", "MCP", "AGENTS.md", "Claude", "Codex CLI", "OpenCode")):
                raise ValueError(f"{filename}: featured skills missing on the first page")
            if not text.strip():
                raise ValueError(f"{filename}: blank page {page.number + 1}")
            entries.extend(int(n) for n in re.findall(r"Test\s+entry\s+(\d+)", text, re.I))
            labels.extend(widget.field_label for widget in page.widgets())
            links.update(link.get("uri") for link in page.get_links())
        if studies != 1:
            raise ValueError(f"{filename}: expected one school with its study period")
        if entries != list(range(entry_count)):
            raise ValueError(f"{filename}: unexpected entry order {entries}")
        if labels != ["2025-01-05 · 1 contribution"]:
            raise ValueError(f"{filename}: unexpected calendar annotations {labels}")
        if "https://cv.example.org/" not in links:
            raise ValueError(f"{filename}: missing public website link")
        if "https://example.org/" not in links:
            raise ValueError(f"{filename}: missing project link")


if __name__ == "__main__":
    wide_files = json.loads(sys.argv[2])
    for item in sys.argv[3:]:
        check(item, int(sys.argv[1]), item in wide_files)
    readers = runpy.run_path(str(Path(__file__).parents[2] / "tools/ci/pdf_readers.py"))
    readers["check_readers"](sys.argv[3:], HEADINGS)
