#!/usr/bin/env python3
"""Rebuild the 720 px WebP reference renders from the original PNG exports.

The originals are NOT shipped inside the repository (they are in the v1.0.0
release pack). Point CABIN_IMAGE_SOURCE at the folder that contains E001/,
E002/, ... and run from the repository root:

    CABIN_IMAGE_SOURCE=/path/to/output/imagegen python3 tools/build_web_previews.py
"""
from __future__ import annotations
import os, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(os.environ.get("CABIN_IMAGE_SOURCE", "")).expanduser()
if not SRC or not SRC.is_dir():
    sys.exit("Set CABIN_IMAGE_SOURCE to the original imagegen folder (contains E001/ ...).")

count = 0
for edir in sorted(SRC.glob("E*")):
    if not edir.is_dir():
        continue
    out = ROOT / "assets" / "imagegen-web" / edir.name
    out.mkdir(parents=True, exist_ok=True)
    for f in sorted(edir.iterdir()):
        if f.name.startswith(".") or f.suffix.lower() not in (".png", ".jpg", ".jpeg"):
            continue
        im = Image.open(f).convert("RGB")
        w, h = im.size
        scale = 720 / max(w, h)
        if scale < 1:
            im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        im.save(out / (f.stem + ".webp"), "WEBP", quality=82, method=6)
        count += 1
print(f"wrote {count} WebP renders from {SRC}")
