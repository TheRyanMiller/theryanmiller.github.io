#!/usr/bin/env python3
"""Build the photography page's grid thumbnails and placeholders.

For every photo listed in _data/photos.json this writes WebP thumbnails to
photos/gallery/thumbs/<name>-<width>.webp and refreshes the photo's width,
height and placeholder (a tiny inline image shown while the thumbnail loads).

Run it after adding, replacing or removing a photo:

    python3 tools/gallery-thumbs.py

Needs Pillow (pip install Pillow).
"""

import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "_data" / "photos.json"
THUMBS = ROOT / "photos" / "gallery" / "thumbs"

# Keep in sync with the srcset in photography.html.
WIDTHS = (400, 640, 960, 1280)
QUALITY = 80
PLACEHOLDER_WIDTH = 16


def webp(image, **options):
    buffer = io.BytesIO()
    image.save(buffer, "WEBP", **options)
    return buffer.getvalue()


def resized(image, width):
    height = max(1, round(image.height * width / image.width))
    return image.resize((width, height), Image.LANCZOS)


def main():
    force = "--force" in sys.argv[1:]
    photos = json.loads(DATA.read_text())
    THUMBS.mkdir(parents=True, exist_ok=True)
    expected = set()

    for photo in photos:
        source = ROOT / photo["path"].lstrip("/")
        with Image.open(source) as opened:
            image = ImageOps.exif_transpose(opened).convert("RGB")

        photo["width"], photo["height"] = image.size
        placeholder = webp(resized(image, PLACEHOLDER_WIDTH), quality=60)
        photo["placeholder"] = "data:image/webp;base64," + base64.b64encode(placeholder).decode()

        for width in WIDTHS:
            target = THUMBS / f"{source.stem}-{width}.webp"
            expected.add(target)
            if not force and target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
                continue
            target.write_bytes(webp(resized(image, min(width, image.width)), quality=QUALITY, method=6))
            print(f"wrote {target.relative_to(ROOT)}")

    for stale in set(THUMBS.glob("*.webp")) - expected:
        stale.unlink()
        print(f"removed {stale.relative_to(ROOT)}")

    lines = ",\n".join("  " + json.dumps(photo) for photo in photos)
    DATA.write_text(f"[\n{lines}\n]\n")
    print(f"updated {DATA.relative_to(ROOT)} ({len(photos)} photos)")


if __name__ == "__main__":
    main()
