
#!/usr/bin/env python3
"""Build the Cabin 77 catalog, split prompt files and catalogue page.

Run from the repository root:  python3 tools/build_data.py
Requires Python 3.10+ and Pillow.
"""
from __future__ import annotations
import json, os, re, struct, sys
from datetime import date
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BT = chr(96)

# ---------------------------------------------------------------- metadata
CATS = {
    "建筑与环境": ("architecture", "Architecture & environment"),
    "家具与床品": ("furniture", "Furniture & bedding"),
    "电子与装饰": ("electronics", "Electronics & decor"),
    "植物与容器": ("plants", "Plants & planters"),
    "收纳与文件": ("storage", "Storage & paper"),
    "灯带": ("led", "LED strips"),
    "独立书籍": ("books", "Books"),
}
DIFF = {"低": ("low", "Low"), "中": ("medium", "Medium"), "高": ("high", "High")}
VIEWS = {
    "原图角度提取版": ("source", "Source angle"),
    "正视图": ("front", "Front"),
    "右侧视图": ("right", "Right"),
    "顶视图": ("top", "Top"),
    "平面贴图": ("albedo", "Flat albedo"),
}
EN = {
 "E001":"Room plinth","E002":"Ochre wall (left)","E003":"Teal wall (right)",
 "E004":"Ochre skirting","E005":"Teal skirting","E006":"Dark casement window frame",
 "E007":"Left window pane","E008":"Right window pane","E009":"Wooden venetian blinds",
 "E010":"Window sill","E011":"Sunset city backdrop","E012":"Door casing",
 "E013":"Two-panel oak door","E014":"Door handle & lock set","E015":"Oak parquet floor",
 "E016":"Floating walnut shelf","E017":"Charcoal upholstered headboard","E018":"Timber bed frame",
 "E019":"Mattress & fitted sheet","E020":"Warm-grey pillow","E021":"Indigo duvet",
 "E022":"Grey-violet patterned rug","E023":"Oak & black bookcase","E024":"Oak desk",
 "E025":"Gaming chair","E026":"Digital clock","E027":"Dark mug","E028":"Square table lamp",
 "E029":"Monitor & stand","E030":"Full-size keyboard","E031":"Mouse","E032":"Desk mat",
 "E033":"PC tower","E034":"Framed sunset print","E035":"Pegboard & hook","E036":"Over-ear headphones",
 "E037":"Trailing plant (shelf)","E038":"Light-grey planter (shelf)","E039":"Trailing plant (bookcase)",
 "E040":"Charcoal planter (bookcase)","E041":"Small desk plant","E042":"White square planter",
 "E043":"Beige lidded storage box","E044":"Grey document tray","E045":"Buff folder 01","E046":"Buff folder 02",
 "E047":"Under-shelf LED strip","E048":"Bookcase bay 1 LED strip","E049":"Bookcase bay 2 LED strip",
 "E050":"Bookcase bay 3 LED strip","E051":"Bookcase bay 4 LED strip","E052":"U-shaped under-bed LED strip",
 "E053":"Shelf book 01","E054":"Shelf book 02","E055":"Shelf book 03","E056":"Shelf book 04",
 "E057":"Bookcase top book 01","E058":"Bookcase top book 02","E059":"Bookcase top book 03",
 "E060":"Bookcase top book 04","E061":"Bookcase top book 05","E062":"Bookcase top book 06",
 "E063":"Bookcase top book 07","E064":"Bookcase top book 08","E065":"Bookcase top book 09",
 "E066":"Bookcase middle book 01","E067":"Bookcase middle book 02","E068":"Bookcase middle book 03",
 "E069":"Bookcase middle book 04","E070":"Bookcase lower book 01","E071":"Bookcase lower book 02",
 "E072":"Bookcase lower book 03","E073":"Bookcase lower book 04","E074":"Bookcase lower book 05",
 "E075":"Bookcase lower book 06","E076":"Bookcase lower book 07","E077":"Bookcase lower book 08",
}
CATEGORY_OF = {}
for i in range(1, 16): CATEGORY_OF[f"E{i:03d}"] = "建筑与环境"
for i in range(16, 26): CATEGORY_OF[f"E{i:03d}"] = "家具与床品"
for i in range(26, 37): CATEGORY_OF[f"E{i:03d}"] = "电子与装饰"
for i in range(37, 43): CATEGORY_OF[f"E{i:03d}"] = "植物与容器"
for i in range(43, 47): CATEGORY_OF[f"E{i:03d}"] = "收纳与文件"
for i in range(47, 53): CATEGORY_OF[f"E{i:03d}"] = "灯带"
for i in range(53, 78): CATEGORY_OF[f"E{i:03d}"] = "独立书籍"

# ---------------------------------------------------------------- parsing
def parse_modeling(text: str):
    sections = {}
    matches = list(re.finditer(r"^### (E\d{3})｜(.+)$", text, re.M))
    for i, m in enumerate(matches):
        aid, name = m.group(1), m.group(2).strip()
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[start:end]
        fence = body.find(BT * 3 + "prompt")
        if fence < 0:
            raise ValueError(f"no prompt fence for {aid}")
        body = body[fence + len(BT * 3 + "prompt"):]
        body = body.lstrip("\n")
        close = body.find("\n" + BT * 3)
        if close < 0:
            raise ValueError(f"no closing fence for {aid}")
        prompt = body[:close].rstrip()
        sections[aid] = {"name_zh": name, "prompt": prompt}
    return sections

def parse_budget(text: str):
    out = {}
    for line in text.splitlines():
        m = re.match(r"^\|\s*(E\d{3})\s+(.+?)\s*\|\s*(低|中|高)\s*\|\s*([\d,]+)\s*\|", line)
        if m:
            out[m.group(1)] = {"difficulty": m.group(3), "budget": int(m.group(4).replace(",", ""))}
    return out

def parse_categories(text: str):
    out = {}
    started = False
    for line in text.splitlines():
        if line.startswith("## 3."):
            started = True
            continue
        if started and line.startswith("## "):
            break
        m = re.match(r"^\|\s*(E\d{3})\s*\|\s*.+?\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|", line)
        if m and m.group(2).strip() in CATS:
            out[m.group(1)] = m.group(2).strip()
    return out

def parse_imagegen(text: str):
    sections = {}
    matches = list(re.finditer(r"^### (E\d{3})｜(.+)$", text, re.M))
    pat = re.compile(
        r"\*\*(?P<label>[^*]+)\*\*\s*→\s*(?P<file>[^\n]+?)\s*\n\s*"
        + BT * 3 + r"text\n(?P<body>.*?)\n" + BT * 3,
        re.S,
    )
    for i, m in enumerate(matches):
        aid, name = m.group(1), m.group(2).strip()
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[start:end]
        items = []
        for im in pat.finditer(body):
            label = im.group("label").strip()
            filename = im.group("file").strip().strip(BT)
            if label not in VIEWS:
                raise ValueError(f"unknown view label {label!r} in {aid}")
            view, view_en = VIEWS[label]
            items.append({"label": label, "view": view, "view_en": view_en,
                          "file": filename, "stem": Path(filename).stem, "prompt": im.group("body").rstrip()})
        if not items:
            # E015 is a single flat-albedo request authored in a slightly different
            # layout (no bold label line): "输出文件：E015_floor_albedo.png".
            mfile = re.search("输出文件：" + BT + "([^" + BT + "]+)" + BT, body)
            fence = body.find(BT * 3 + "text")
            if mfile and fence >= 0:
                content = body[fence + len(BT * 3 + "text"):].lstrip("\n")
                close = content.find("\n" + BT * 3)
                filename = mfile.group(1)
                items.append({"label": "平面贴图", "view": "albedo", "view_en": "Flat albedo",
                              "file": filename, "stem": Path(filename).stem,
                              "prompt": content[:close].rstrip()})
        if items:
            sections[aid] = {"name_zh": name, "items": items}
    return sections

def glb_info(path: Path):
    with open(path, "rb") as f:
        magic, ver, length = struct.unpack("<4sII", f.read(12))
        clen, ctype = struct.unpack("<II", f.read(8))
        j = json.loads(f.read(clen))
    acc = j.get("accessors", [])
    tris = verts = 0
    for m in j.get("meshes", []):
        for p in m.get("primitives", []):
            pos = p.get("attributes", {}).get("POSITION")
            if "indices" in p:
                n = acc[p["indices"]]["count"]
            else:
                n = acc[pos]["count"] if pos is not None else 0
            if p.get("mode", 4) == 4:
                tris += n // 3
            if pos is not None:
                verts += acc[pos]["count"]
    return {
        "bytes": length, "tris": tris, "verts": verts,
        "meshes": len(j.get("meshes", [])), "nodes": len(j.get("nodes", [])),
        "materials": len(j.get("materials", [])), "images": len(j.get("images", [])),
        "textures": len(j.get("textures", [])),
        "animations": len(j.get("animations", [])), "skins": len(j.get("skins", [])),
        "generator": j.get("asset", {}).get("generator", ""),
    }

# ---------------------------------------------------------------- build
def main():
    doc_mod = (ROOT / "docs" / "prompts-modeling.md").read_text(encoding="utf-8")
    doc_img = (ROOT / "docs" / "prompts-imagegen.md").read_text(encoding="utf-8")
    modeling = parse_modeling(doc_mod)
    budgets = parse_budget(doc_mod)
    img_cats = parse_categories(doc_img)
    imagegen = parse_imagegen(doc_img)

    missing = []
    assets = []
    total_tris = total_budget = total_textures = 0
    imagegen_total = 0
    imagegen_authored = 0
    imagegen_gaps = []
    prompt_chars = 0
    for aid in sorted(modeling):
        name_zh = modeling[aid]["name_zh"]
        cat_zh = img_cats.get(aid) or CATEGORY_OF.get(aid)
        if cat_zh not in CATS:
            raise ValueError(f"category for {aid} unknown: {cat_zh}")
        cid, cen = CATS[cat_zh]
        b = budgets[aid]
        did, den = DIFF[b["difficulty"]]
        glb = ROOT / "assets" / "models" / aid / f"{aid}.glb"
        blend = ROOT / "assets" / "models" / aid / f"{aid}.blend"
        views = ROOT / "assets" / "models" / aid / f"{aid}_views.jpg"
        thumb = ROOT / "assets" / "thumbs" / f"{aid}.webp"
        textures = sorted(p.name for p in (ROOT / "assets" / "models" / aid / "textures").glob("*")) if (ROOT / "assets" / "models" / aid / "textures").is_dir() else []
        total_textures += len(textures)
        for p in (glb, blend, views):
            if not p.exists():
                missing.append(str(p.relative_to(ROOT)))
            elif not thumb.exists():
                missing.append(str(thumb.relative_to(ROOT)))
        info = glb_info(glb) if glb.exists() else {}
        total_tris += info.get("tris", 0)
        total_budget += b["budget"]
        prompt_chars += len(modeling[aid]["prompt"])
        sources = []
        authored = imagegen.get(aid, {}).get("items", [])
        for it in authored:
            web = f"assets/imagegen-web/{aid}/{it['stem']}.webp"
            if not (ROOT / web).exists():
                imagegen_gaps.append(f"{aid}/{it['stem']}")
                continue
            with Image.open(ROOT / web) as im:
                iw, ih = im.size
            sources.append({
                "view": it["view"], "view_en": it["view_en"], "label": it["label"],
                "file": it["file"], "image": web, "w": iw, "h": ih,
                "prompt": f"prompts/imagegen/{aid}/{it['stem']}.md",
            })
        imagegen_authored += len(authored)
        imagegen_total += len(sources)
        assets.append({
            "id": aid, "name": EN[aid], "name_zh": name_zh,
            "category": cid, "category_zh": cat_zh, "category_en": cen,
            "difficulty": did, "difficulty_zh": b["difficulty"], "difficulty_en": den,
            "budget": b["budget"], "tris": info.get("tris", 0), "verts": info.get("verts", 0),
            "files": {
                "glb": f"assets/models/{aid}/{aid}.glb",
                "blend": f"assets/models/{aid}/{aid}.blend",
                "views": f"assets/models/{aid}/{aid}_views.jpg",
                "thumb": f"assets/thumbs/{aid}.webp",
                "textures": [f"assets/models/{aid}/textures/{t}" for t in textures],
            },
            "glb": {k: info.get(k) for k in ("bytes","meshes","nodes","materials","images","animations","skins","generator")},
            "sources": sources,
            "prompt": f"prompts/modeling/{aid}.md",
        })
    scene_files = {
        "glb": "assets/scene/cabin-assembled.glb",
        "blend": "assets/scene/cabin-assembled.blend",
        "web": "assets/scene/cabin-web.glb",
        "showcase": "https://mushan-bit.github.io/cabin/",
    }
    scene_info = glb_info(ROOT / scene_files["glb"]) if (ROOT / scene_files["glb"]).exists() else {}
    scene = {
        "name": "Assembled cabin",
        "assets": len(assets),
        "triangles": scene_info.get("tris", 0),
        "files": scene_files,
        "glb": scene_info,
        "footprint_m": [5.79, 5.79],
        "height_m": 3.28,
    }
    ceiling = total_budget
    stats = {
        "assets": len(assets),
        "triangles": total_tris,
        "triangle_budget": total_budget,
        "triangle_ceiling": ceiling,
        "budget_used_pct": round(total_tris / ceiling * 100, 1),
        "imagegen_renders": imagegen_total,
        "modeling_prompts": len(modeling),
        "imagegen_prompts": imagegen_authored,
        "imagegen_gaps": len(imagegen_gaps),
        "textures": total_textures,
        "prompt_chars": prompt_chars,
        "glb_bytes": sum(a["glb"]["bytes"] or 0 for a in assets),
    }
    catalog = {
        "schema": 1,
        "project": "Cabin 77",
        "generated": date.today().isoformat(),
        "reference": "reference_scene.png",
        "imagegen_gaps": imagegen_gaps,
        "stats": stats,
        "categories": [
            {"id": cid, "name": cen, "name_zh": zh,
             "count": sum(1 for a in assets if a["category"] == cid)}
            for zh, (cid, cen) in CATS.items()
            if any(a["category"] == cid for a in assets)
        ],
        "assets": assets,
        "scene": scene,
    }
    (ROOT / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # ------------------------------------------------------------ prompts
    pdir = ROOT / "prompts"
    for aid, sec in modeling.items():
        sources = next(a["sources"] for a in assets if a["id"] == aid)
        cat = next(a for a in assets if a["id"] == aid)
        lines = [f"# {aid} · {EN[aid]}", "", f"> {sec['name_zh']}"]
        lines += ["", f"**Category** {cat['category_en']} · **Difficulty** {cat['difficulty_en']} · "
                      f"**Budget** {cat['budget']:,} tris · **Delivered** {cat['tris']:,} tris", ""]
        lines += [f"- Preview sheet: [assets/models/{aid}/{aid}_views.jpg](../../../assets/models/{aid}/{aid}_views.jpg)",
                  f"- GLB: [assets/models/{aid}/{aid}.glb](../../../assets/models/{aid}/{aid}.glb)",
                  f"- Blender: [assets/models/{aid}/{aid}.blend](../../../assets/models/{aid}/{aid}.blend)"]
        if sources:
            refs = " · ".join(f"[{s['view']}](../../../assets/imagegen-web/{aid}/{Path(s['image']).name})" for s in sources)
            lines.append(f"- Reference renders: {refs}")
            eps = " · ".join(f"[{s['view']}](../../imagegen/{aid}/{Path(s['prompt']).name})" for s in sources)
            lines.append(f"- Extraction prompts: {eps}")
        else:
            lines.append("- Reference renders: none were produced for this asset.")
        gap_items = [it for it in imagegen.get(aid, {}).get("items", [])
                     if not (ROOT / f"assets/imagegen-web/{aid}/{it['stem']}.webp").exists()]
        if gap_items:
            lines.append("- Requested but not rendered in this export: "
                         + ", ".join(it["view"] for it in gap_items)
                         + " (their prompts are still included under prompts/imagegen/)")
        lines += ["", "---", "", f"{BT*3}text", sec["prompt"], f"{BT*3}", ""]
        out = pdir / "modeling" / f"{aid}.md"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text("\n".join(lines), encoding="utf-8")

    for aid, sec in imagegen.items():
        cat = next(a for a in assets if a["id"] == aid)
        for it in sec["items"]:
            avail = (ROOT / f"assets/imagegen-web/{aid}/{it['stem']}.webp").exists()
            ref = (f"- Reference render: [webp](../../../assets/imagegen-web/{aid}/{it['stem']}.webp)"
                   if avail else
                   "- Reference render: not produced in this export; this is the authored request and can be re-run.")
            lines = [f"# {aid} · {EN[aid]} — {it['view_en']}", "",
                     f"> {sec['name_zh']} · {it['label']}", "",
                     f"- Asset: [{aid}](../../modeling/{aid}.md) · {cat['category_en']} · {cat['difficulty_en']}",
                     f"- Output file: {it['file']}",
                     ref,
                     f"- Collection: [docs/prompts-imagegen.md](../../../docs/prompts-imagegen.md)",
                     "", "---", "", f"{BT*3}text", it["prompt"], f"{BT*3}", ""]
            out = pdir / "imagegen" / aid / f"{it['stem']}.md"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text("\n".join(lines), encoding="utf-8")

    # ------------------------------------------------------------ catalog.md
    cat_lines = [
        "# Asset catalog",
        "",
        f"{stats['assets']} assets · {stats['triangles']:,} triangles delivered "
        f"(ceiling {stats['triangle_ceiling']:,}) · {stats['imagegen_renders']} extraction renders · "
        f"{stats['imagegen_prompts']} image prompts · {stats['textures']} texture files.",
        "",
        "| Category | Assets | Triangles |",
        "|---|---:|---:|",
    ]
    for c in catalog["categories"]:
        tris = sum(a["tris"] for a in assets if a["category"] == c["id"])
        cat_lines.append(f"| {c['name']} ({c['name_zh']}) | {c['count']} | {tris:,} |")
    cat_lines += ["", "## All assets", "",
                  "| ID | Asset | Category | Diff. | Tris / budget | Files | Prompt |",
                  "|---|---|---|---:|---:|---|---|"]
    for a in assets:
        cat_lines.append(
            f"| [{a['id']}](../prompts/modeling/{a['id']}.md) | {a['name']}<br>{a['name_zh']} | {a['category_en']} | "
            f"{a['difficulty_en']} | {a['tris']:,} / {a['budget']:,} | "
            f"[GLB](../{a['files']['glb']}) · [BLEND](../{a['files']['blend']}) · [sheet](../{a['files']['views']}) | "
            f"[modeling](../prompts/modeling/{a['id']}.md) |"
        )
    cat_lines += ["", "## Assembled scene", "",
                  "| File | Size | What it is |", "|---|---:|---|",
                  f"| [cabin-assembled.glb](../{scene_files['glb']}) | "
                  f"{scene_info.get('bytes', 0) / 1000000:.1f} MB | all 77 assets merged, embedded textures |",
                  f"| [cabin-assembled.blend](../{scene_files['blend']}) | "
                  f"{(ROOT / scene_files['blend']).stat().st_size / 1000000:.1f} MB | Blender 5.2 source scene |",
                  f"| [cabin-web.glb](../{scene_files['web']}) | "
                  f"{(ROOT / scene_files['web']).stat().st_size / 1048576:.1f} MB | lightweight web edition |",
                  f"| Stats | {scene['triangles']:,} tris · {scene_info.get('nodes', 0)} nodes · "
                  f"{scene_info.get('meshes', 0)} meshes · {scene_info.get('materials', 0)} materials | "
                  f"[Open the cabin experience](https://mushan-bit.github.io/cabin/) |"]
    (ROOT / "docs" / "catalog.md").write_text("\n".join(cat_lines) + "\n", encoding="utf-8")

    print(json.dumps(stats, ensure_ascii=False, indent=1))
    if missing:
        print("MISSING:", *missing, sep="\n  ")
        sys.exit(1)

if __name__ == "__main__":
    main()
