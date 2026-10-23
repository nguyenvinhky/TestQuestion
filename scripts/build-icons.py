"""Draw the app icon (a small deck of study cards with a tick) as PNG files.

Standard library only: shapes are rasterised with 3x3 supersampling and written
with zlib. Output goes to assets/icons/ and is referenced by manifest.webmanifest
and index.html. The artwork stays inside the central 80% so it also works as a
"maskable" icon that Android crops to a circle or squircle.

Run: python scripts/build-icons.py
"""
import struct
import zlib
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
OUT = BASE / "assets" / "icons"
SIZES = {"icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180}

INK = (15, 23, 42)
SLATE = (51, 65, 85)
SLATE_LIGHT = (100, 116, 139)
WHITE = (255, 255, 255)


def in_round_rect(x, y, x0, y0, x1, y1, r):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5


def colour_at(u, v):
    """Colour of the icon at unit coordinates (0..1)."""
    if in_round_rect(u, v, 0.25, 0.33, 0.75, 0.78, 0.07):          # front card
        tick = min(seg_dist(u, v, 0.37, 0.56, 0.46, 0.65), seg_dist(u, v, 0.46, 0.65, 0.63, 0.46))
        return INK if tick <= 0.035 else WHITE
    if in_round_rect(u, v, 0.29, 0.27, 0.71, 0.37, 0.05):          # middle card edge
        return SLATE_LIGHT
    if in_round_rect(u, v, 0.33, 0.21, 0.67, 0.31, 0.05):          # back card edge
        return SLATE
    return INK                                                     # full-bleed background


def render(size, ss=3):
    rows = []
    for y in range(size):
        row = bytearray([0])  # PNG filter type 0
        for x in range(size):
            r = g = b = 0
            for sy in range(ss):
                for sx in range(ss):
                    c = colour_at((x + (sx + 0.5) / ss) / size, (y + (sy + 0.5) / ss) / size)
                    r += c[0]; g += c[1]; b += c[2]
            n = ss * ss
            row += bytes((r // n, g // n, b // n))
        rows.append(bytes(row))
    return b"".join(rows)


def png(size, raw):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)  # 8-bit RGB
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, size in SIZES.items():
        (OUT / name).write_bytes(png(size, render(size)))
        print(f"Wrote assets/icons/{name} ({size}x{size})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
