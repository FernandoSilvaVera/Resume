"""Check published downloads without printing any profile details."""
import sys
import pymupdf as pdf

from pdf_readers import check_readers


def check(filename, days, markdown):
    with pdf.open(filename) as doc:
        xml = doc.get_xml_metadata()
        if markdown:
            from xml.etree import ElementTree
            source = ElementTree.fromstring(xml).findtext(".//{http://purl.org/dc/elements/1.1/}source")
            if source != markdown or source not in doc.metadata["subject"].splitlines():
                raise ValueError(f"{filename}: incorrect biography URL")
        elif "dc:source" in xml:
            raise ValueError(f"{filename}: unexpected biography metadata")
        if not len(doc):
            raise ValueError(f"{filename}: no pages")
        for page in doc:
            if abs(page.rect.width - 595.28) > 2 or abs(page.rect.height - 841.89) > 2:
                raise ValueError(f"{filename}: page {page.number + 1} is not A4")
            if not page.get_text().strip():
                raise ValueError(f"{filename}: empty page {page.number + 1}")
        if len(list(doc[0].widgets())) != days:
            raise ValueError(f"{filename}: wrong calendar field count")


if __name__ == "__main__":
    for item in sys.argv[3:]:
        check(item, int(sys.argv[1]), sys.argv[2])
    check_readers(sys.argv[3:])
    print(f"Verified {len(sys.argv) - 3} release PDFs.")
