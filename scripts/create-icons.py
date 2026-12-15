"""Render the project's own geometric star mark as PNG/ICO, using only stdlib."""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "build"
OUT.mkdir(exist_ok=True)
POINTS = [(32, 8), (37.5, 25.5), (55, 31), (37.5, 36.5), (32, 54), (26.5, 36.5), (9, 31), (26.5, 25.5)]

def inside(x, y):
    hit = False
    previous = POINTS[-1]
    for current in POINTS:
        ax, ay = previous
        bx, by = current
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            hit = not hit
        previous = current
    return hit

def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)

def png(size):
    pixels = bytearray()
    for row in range(size):
        pixels.append(0)
        for col in range(size):
            coverage = 0
            for sy in (0.25, 0.75):
                for sx in (0.25, 0.75):
                    coverage += inside((col + sx) / size * 64, (row + sy) / size * 64)
            t = coverage / 4
            base, gold = (21, 62, 53), (230, 200, 139)
            pixels.extend([round(base[i] * (1 - t) + gold[i] * t) for i in range(3)] + [255])
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(bytes(pixels), 9)) + chunk(b"IEND", b"")

sizes = (16, 32, 48, 64, 128, 256)
images = [png(size) for size in sizes]
(OUT / "icon.png").write_bytes(images[-1])
offset = 6 + 16 * len(sizes)
directory = bytearray(struct.pack("<HHH", 0, 1, len(sizes)))
for size, data in zip(sizes, images):
    directory.extend(struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(data), offset))
    offset += len(data)
(OUT / "icon.ico").write_bytes(bytes(directory) + b"".join(images))
print("Created build/icon.png and build/icon.ico")
