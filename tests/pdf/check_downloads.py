"""Check actual PDF contents rather than inferring them from the DOM."""
import re
import sys
from xml.etree import ElementTree
import pymupdf as pdf


def check_initials(page, filename):
    # The fixture has a portrait fallback (AR) and an Atlas Example badge (AE).
    if any(word[4] in {"AR", "AE"} for word in page.get_text("words")):
        raise ValueError(f"{filename}: decorative initials leaked into selectable text")


def check(filename, entry_count):
    with pdf.open(filename) as doc:
        if doc.xref_get_key(doc.pdf_catalog(), "StructTreeRoot")[0] != "xref":
            raise ValueError(f"{filename}: missing tagged PDF structure")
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
            check_initials(page, filename)
            text = page.get_text()
            if "CV for AI agents" in text or (page.number == 0 and "cv.example.org" not in text):
                raise ValueError(f"{filename}: unexpected print contact")
            normalized = re.sub(r"\s+", "", text).casefold()
            if page.number == 0 and not all(s in normalized for s in ("alexrivera", "atlasexample")):
                raise ValueError(f"{filename}: missing name or employer")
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
    for item in sys.argv[2:]:
        check(item, int(sys.argv[1]))
