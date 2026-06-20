"""Extract each scanned PDF page to a PNG using pypdf + pillow (no external deps).

The TestQuestion PDFs are scanned images: every page holds exactly one embedded
PNG. We pull that image out per page so Claude's vision can OCR + structure it.

Output: work/{topic}/page-NN.png
Run:    python scripts/extract-pdf-pages.py
"""
import sys
import unicodedata
from pathlib import Path

import pypdf

BASE = Path(__file__).resolve().parent.parent  # .../TestQuestion
WORK = BASE / "work"

# Map a PDF to a short topic key by keywords in its filename. Match on a
# diacritic-folded, upper-cased form so NFC/NFD differences in the Vietnamese
# filenames don't break the comparison.
TOPIC_RULES = [
    ("5s", ("5S",)),
    ("esd", ("ESD",)),
    ("phan-i", ("PHAN",)),
]


def fold(text: str) -> str:
    """Strip combining diacritics and upper-case for robust matching."""
    decomposed = unicodedata.normalize("NFD", text)
    no_marks = "".join(c for c in decomposed if not unicodedata.combining(c))
    return no_marks.upper()


def topic_for(name: str):
    folded = fold(name)
    for key, needles in TOPIC_RULES:
        if any(fold(n) in folded for n in needles):
            return key
    return None


def extract_pdf(pdf_path: Path, topic: str) -> int:
    reader = pypdf.PdfReader(str(pdf_path))
    out_dir = WORK / topic
    out_dir.mkdir(parents=True, exist_ok=True)
    written = 0
    for i, page in enumerate(reader.pages, start=1):
        images = page.images
        if not images:
            print(f"  WARN: page {i} of {topic} has no embedded image", file=sys.stderr)
            continue
        # One scanned image per page; if multiple, keep the largest by pixel area.
        best = max(images, key=lambda im: im.image.size[0] * im.image.size[1])
        img = best.image
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        dest = out_dir / f"page-{i:02d}.png"
        img.save(dest, format="PNG")
        written += 1
    return written


def main() -> int:
    pdfs = sorted(BASE.glob("*.pdf"))
    if not pdfs:
        print(f"No PDFs found in {BASE}", file=sys.stderr)
        return 1
    total = 0
    for pdf in pdfs:
        topic = topic_for(pdf.name)
        if not topic:
            print(f"SKIP (no topic match): {pdf.name}", file=sys.stderr)
            continue
        n = extract_pdf(pdf, topic)
        total += n
        print(f"{topic:7s} <- {pdf.name}  ({n} pages)")
    print(f"DONE: {total} page image(s) written under {WORK}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
