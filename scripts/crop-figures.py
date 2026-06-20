"""Crop figures/diagrams from scanned pages into data/images/ using Pillow.

Figures are specified by fractional bounding boxes (left, top, right, bottom) of
the source page image, so they are independent of exact pixel size. Run, then
eyeball the crops in data/images/ and adjust FIGURES if a box is off.

Run: python scripts/crop-figures.py
"""
from pathlib import Path

from PIL import Image

BASE = Path(__file__).resolve().parent.parent
WORK = BASE / "work"
IMAGES = BASE / "data" / "images"

# id -> {topic, page, frac:(left, top, right, bottom) as 0..1 of page size}
FIGURES = {
    "esd-021": {"topic": "esd", "page": 5, "frac": (0.29, 0.150, 0.63, 0.320)},
    "esd-037": {"topic": "esd", "page": 8, "frac": (0.46, 0.730, 0.68, 0.778)},
    "esd-043": {"topic": "esd", "page": 10, "frac": (0.26, 0.235, 0.74, 0.378)},
}


def crop_one(qid: str, spec: dict) -> str:
    src = WORK / spec["topic"] / f"page-{spec['page']:02d}.png"
    img = Image.open(src)
    w, h = img.size
    l, t, r, b = spec["frac"]
    box = (int(l * w), int(t * h), int(r * w), int(b * h))
    crop = img.crop(box)
    IMAGES.mkdir(parents=True, exist_ok=True)
    dest = IMAGES / f"{qid}-fig1.png"
    crop.save(dest, format="PNG")
    print(f"{qid}: {src.name} {box} -> images/{dest.name} ({crop.size[0]}x{crop.size[1]})")
    return f"images/{dest.name}"


def main() -> int:
    for qid, spec in FIGURES.items():
        crop_one(qid, spec)
    print(f"DONE: {len(FIGURES)} figure(s) cropped to {IMAGES}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
