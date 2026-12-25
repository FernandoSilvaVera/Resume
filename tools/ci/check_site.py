"""Check published downloads without printing any profile details."""
import sys
import pymupdf as pdf


def check(filename, days):
    with pdf.open(filename) as doc:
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
    for item in sys.argv[2:]:
        check(item, int(sys.argv[1]))
    print(f"Verified {len(sys.argv) - 2} release PDFs.")
