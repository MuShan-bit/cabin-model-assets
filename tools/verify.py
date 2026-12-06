#!/usr/bin/env python3
"""Verify the published repository: files, links, counts and gallery payload."""
from __future__ import annotations
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []
warnings: list[str] = []

cat = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
assets = cat["assets"]
stats = cat["stats"]

def need(rel: str, label: str = ""):
    if not (ROOT / rel).exists():
        errors.append(f"missing {label or 'file'}: {rel}")

# ---- headline counts
expected = {"assets": 77, "triangles": 41542, "triangle_ceiling": 43792,
            "imagegen_renders": 302, "modeling_prompts": 77,
            "imagegen_prompts": 305, "imagegen_gaps": 3}
for k, v in expected.items():
    if stats.get(k) != v:
        errors.append(f"stat {k} = {stats.get(k)!r}, expected {v}")

# ---- per-asset
seen = set()
for a in assets:
    if a["id"] in seen:
        errors.append(f"duplicate asset {a['id']}")
    seen.add(a["id"])
    for key in ("glb", "blend", "views", "thumb"):
        need(a["files"][key], f"{a['id']} {key}")
    need(a["prompt"], f"{a['id']} prompt")
    if not a["glb"].get("bytes"):
        errors.append(f"{a['id']} has no GLB stats")
    if a["tris"] > a["budget"]:
        errors.append(f"{a['id']} over budget: {a['tris']} > {a['budget']}")
    for t in a["files"]["textures"]:
        need(t, f"{a['id']} texture")
    for s in a["sources"]:
        need(s["image"], f"{a['id']} {s['view']} render")
        need(s["prompt"], f"{a['id']} {s['view']} prompt")
    if len(a["sources"]) not in (0, 1, 4):
        warnings.append(f"{a['id']} has {len(a['sources'])} reference renders")

if len(assets) != 77:
    errors.append(f"catalog has {len(assets)} assets")
if sum(a["tris"] for a in assets) != stats["triangles"]:
    errors.append("triangle total does not match asset sum")
if sum(len(a["sources"]) for a in assets) != stats["imagegen_renders"]:
    errors.append("render total does not match source count")

# ---- prompt files on disk
modeling = list((ROOT / "prompts" / "modeling").glob("E*.md"))
imagegen = list((ROOT / "prompts" / "imagegen").glob("E*/*.md"))
if len(modeling) != 77:
    errors.append(f"prompts/modeling has {len(modeling)} files")
if len(imagegen) != 305:
    errors.append(f"prompts/imagegen has {len(imagegen)} files")

# ---- generated assets
scene = cat.get("scene")
if not scene:
    errors.append("catalog has no assembled scene")
else:
    for key in ("glb", "blend", "web"):
        need(scene["files"][key], f"scene {key}")
    if not str(scene["files"].get("showcase", "")).startswith("http"):
        need(scene["files"]["showcase"], "scene showcase")
    if scene["assets"] != 77:
        errors.append(f"assembled scene assets = {scene['assets']}")
    if scene["triangles"] != stats["triangles"]:
        errors.append("assembled scene triangle count does not match the set")
for rel in ("docs/catalog.md", "docs/assets/catalog.js", "docs/gallery.html",
            "docs/overview.html", "docs/imagegen.html", "docs/pipeline.md",
            "README.md", "README.zh-CN.md", "NOTICE.md", "LICENSE", "LICENSE-MIT"):
    need(rel)

cjs = (ROOT / "docs" / "assets" / "catalog.js").read_text(encoding="utf-8")
if '"project":"Cabin 77"' not in cjs or cjs.count('"id":"E') < 77:
    errors.append("docs/assets/catalog.js looks stale or truncated")

# ---- link check for local markdown/html links
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)\s]+)\)|<(?:a|img|script|link)\b[^>]*?(?:href|src)=\"([^\"]+)\"", re.I)

def check_links(path: Path):
    text = path.read_text(encoding="utf-8")
    for m in LINK_RE.finditer(text):
        raw = (m.group(1) or m.group(2) or "").strip()
        if not raw or raw.startswith(("http://", "https://", "mailto:", "#", "data:")):
            continue
        raw = raw.split("#", 1)[0]
        if not raw:
            continue
        target = (path.parent / raw).resolve()
        try:
            target.relative_to(ROOT.resolve())
        except ValueError:
            warnings.append(f"link escapes repo: {path.relative_to(ROOT)} -> {raw}")
            continue
        if not target.exists():
            errors.append(f"broken link: {path.relative_to(ROOT)} -> {raw}")

for p in list(ROOT.glob("*.md")) + list((ROOT / "docs").glob("*.md")):
    check_links(p)
for p in (ROOT / "docs").glob("*.html"):
    check_links(p)

# ---- hygiene
for junk in ROOT.rglob(".DS_Store"):
    errors.append(f"junk file: {junk.relative_to(ROOT)}")
for junk in ROOT.rglob("__pycache__"):
    warnings.append(f"cache dir: {junk.relative_to(ROOT)}")

if warnings:
    print("WARNINGS")
    for w in warnings:
        print("  -", w)
if errors:
    print("ERRORS")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"OK: {stats['assets']} assets · {stats['triangles']:,} tris · "
      f"{stats['imagegen_renders']} renders · {stats['imagegen_prompts']} image prompts · "
      f"{stats['modeling_prompts']} modeling prompts")
