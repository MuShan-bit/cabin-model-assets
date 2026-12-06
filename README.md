# Cabin 77

<p align="center">
  <img src="docs/media/hero.jpg" alt="The assembled Cabin 77 room: a miniature bedroom with ochre and teal walls, a bed under a sunset window, a desk and bookshelf." width="100%">
</p>

<p align="center">
  <b>A tiny sunset cabin, put back together. Twelve assemblies, 77 editable source files.</b><br>
  12 assemblies · 77 source files · 41,542 triangles · 302 renders · 382 prompts · GLB + Blender + PBR textures
</p>

<p align="center">
  <a href="https://mushan-bit.github.io/cabin/"><b>Enter the cabin ↗</b></a> ·
  <a href="https://mushan-bit.github.io/cabin-77/">Asset library</a> ·
  <a href="https://mushan-bit.github.io/cabin-77/docs/gallery.html">Source files</a> ·
  <a href="docs/catalog.md">Catalog</a> ·
  <a href="docs/prompts-modeling.md">Modeling prompts</a> ·
  <a href="docs/prompts-imagegen.md">Extraction prompts</a> ·
  <a href="https://github.com/MuShan-bit/cabin-77/releases">Release pack</a>
</p>

<p align="center">
  <img alt="77 assets" src="https://img.shields.io/badge/assets-77-c4622d?style=flat-square">
  <img alt="41,542 triangles" src="https://img.shields.io/badge/triangles-41%2C542-2e6b64?style=flat-square">
  <img alt="382 prompts" src="https://img.shields.io/badge/prompts-382-dfae58?style=flat-square">
  <img alt="glTF 2.0" src="https://img.shields.io/badge/glTF-2.0-87b7a2?style=flat-square">
  <img alt="Blender 5.2" src="https://img.shields.io/badge/Blender-5.2-241c16?style=flat-square">
  <img alt="CC BY 4.0" src="https://img.shields.io/badge/license-CC%20BY%204.0-6b7f6a?style=flat-square">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a>
</p>

---

## What this is

One warm little room, put back together.

The assemblies come first, not the inventory. Every object in the reference illustration — the ochre wall, the blinds, the indigo duvet, the gaming chair, each book, the LED strips, the thin window glass — was extracted with strict orthographic reference renders, then rebuilt in Blender against a written modeling prompt with a triangle ceiling, component breakdown, hidden-geometry requirements and an exclusion list.

The result is **one assembled cabin, presented as twelve splittable assemblies**: the complete bed, bookshelf, chair, wall art, window, pegboard, desk, door, bedside shelf, alarm clock, rug and cabin shell. The **77 files are the parts bin**, not the headline: 25 books share one swap group, six LED segments form two runs, and the library counts them honestly.

The asset library lets you:

- **Split / reassemble** any assembly into its source parts, with the model on one side and the part list on the other.
- **Select a part** in the 3D view or the part list, then swap it for another model of the same kind — books, plants and pots, storage boxes or folders.
- **Open and close the window blinds** while the sill and city view stay in place.
- **Open any of the twelve assemblies** on its own and inspect all 77 source models.

**[Enter the full cabin experience ↗](https://mushan-bit.github.io/cabin/)** — the companion Three.js site. Its source is **[MuShan-bit/cabin](https://github.com/MuShan-bit/cabin)**.

The paper trail is still public: all **382 prompts**, **302 extraction renders**, the 77 modeling prompts, a machine-readable catalog and QC contact sheets.

**Project language note:** the prompts are Chinese-language originals (the production language of this set). The website has an EN / 中文 switch; asset names are bilingual; geometry, budgets and deliverables are language-independent.

## What's inside

| Component | Detail |
|---|---|
| **12 assemblies** | complete bed · complete bookshelf · chair · wall art · complete window · pegboard · desk · door · bedside shelf · alarm clock · rug · cabin shell. |
| **77 source files** | E001–E077 cabin interior. Every file ships as **GLB** (embedded textures) and **Blender 5.2 .blend**; books and LED segments are separate by design. |
| **302 reference renders** | Web-optimized WebP at 720 px; original-resolution PNGs in the release pack. Source-angle + orthographic front/right/top. |
| **382 prompts** | **77** modeling prompts, **305** image-extraction prompts. One file per request, ready to copy. |
| **93 texture files** | Loose maps on the assets; GLBs embed their images. |
| **5-view contact sheets** | One QC sheet per asset (<code>assets/models/E001/E001_views.jpg</code>, …). |
| **Assembled cabin** | Full GLB (41.2 MB) + Blender source (39.6 MB) + a 3.7 MB web edition, all 77 files in one scene; the asset library splits the twelve assemblies into parts. |
| **catalog.json** | Every asset, triangle count, budget, file path, reference render and prompt path. |

Totals: **41,542 triangles delivered against a 43,792 ceiling (94.9 %)**, in a room roughly **5.8 × 5.8 × 3.3 m**.

## Quick start

### Blender

Open any <code>.blend</code> directly, or import a GLB:

    import bpy
    bpy.ops.import_scene.gltf(filepath="assets/models/E025/E025.glb")

The Blender files are Z-up and use metres. GLBs are Y-up as required by glTF. Origins sit at the floor-contact point and are centred on the footprint, so most assets drop straight onto Y = 0 in Three.js.

### Three.js

    import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

    const gltf = await new GLTFLoader().loadAsync("assets/models/E025/E025.glb");
    gltf.scene.position.y = 0;
    scene.add(gltf.scene);

### Anywhere with a web component

    <script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer/dist/model-viewer.min.js"></script>
    <model-viewer src="assets/models/E025/E025.glb" camera-controls auto-rotate></model-viewer>

### The room, not the inventory

<p align="center">
  <img src="docs/media/assembled-window.jpg" alt="The assembled Cabin 77 room: bed, sunset window, desk, shelf and LED strips in one scene." width="100%">
</p>

The full experience lives at **[mushan-bit.github.io/cabin](https://mushan-bit.github.io/cabin/)** — an interactive Three.js cabin with props you can inspect and a time-of-day window. This repository keeps the source files and the assembly:

- <code>assets/scene/cabin-assembled.glb</code> — 41.2 MB full-detail model: 443 nodes, 359 meshes, 214 materials, embedded textures.
- <code>assets/scene/cabin-assembled.blend</code> — 39.6 MB Blender 5.2 scene with the camera and light rig; textures packed.
- <code>assets/scene/cabin-web.glb</code> — 3.7 MB lightweight web edition used by the asset library and the companion cabin site.

**[Asset library](https://mushan-bit.github.io/cabin-77/)** · **[All source files](https://mushan-bit.github.io/cabin-77/docs/gallery.html)** · **[Live cabin](https://mushan-bit.github.io/cabin/)** · **[Cabin source](https://github.com/MuShan-bit/cabin)** · [GLB](assets/scene/cabin-assembled.glb) · [Blender](assets/scene/cabin-assembled.blend)

Use the per-asset files when you need clean origins, per-object materials and editable topology. Use the asset library when you want the complete assemblies, not the inventory.

## Browse the kit

The **[asset library](https://mushan-bit.github.io/cabin-77/)** presents twelve complete assemblies, each with a split view, part selection and same-kind swaps; the window's blinds open and close. The **[source-files browser](https://mushan-bit.github.io/cabin-77/docs/gallery.html)** is the parts bin: search, category filters, a per-asset 3D viewer, reference renders and the modeling prompt in a copy box.

| Category | Assets | Triangles |
|---|---:|---:|
| Architecture & environment | 15 | 2,480 |
| Furniture & bedding | 10 | 13,714 |
| Electronics & decor | 11 | 11,226 |
| Plants & planters | 6 | 8,930 |
| Storage & paper | 4 | 872 |
| LED strips | 6 | 720 |
| Books | 25 | 3,600 |
| **Total** | **77** | **41,542** |

The full per-asset table — with triangle budget, delivered count, GLB / BLEND / sheet / prompt links — is in **[docs/catalog.md](docs/catalog.md)**.

<p align="center">
  <img src="docs/media/sheet-example.jpg" alt="Five-view contact sheet for the E025 gaming chair." width="760">
</p>

<p align="center"><sub>Every asset has a five-view QC sheet. This is E025, the heaviest prop.</sub></p>


## The prompts

The set was built in two passes, and both are published per request.

### 1 · Extraction — 305 prompts, 302 renders

For each of the 77 cabin items, the image model was asked for one source-angle extraction plus three strict orthographic views: **front** (camera at −Y), **right** (camera at +X) and **top** (camera at +Z). Every prompt fixes the object's W:D:H ratio, forbids perspective, demands a true RGBA background, and lists the occluders that must be removed. E015 (the floor) is a single flat albedo instead of four views.

    任务：E001「房间灰色承重底座」；只输出这个目标的一张独立图。
    本次只输出 1 张正视图：相机位于局部 -Y 轴，沿 +Y 方向水平看向物体……
    必须使用严格正交投影（orthographic projection），绝对没有透视或近大远小……
    必须排除：木地板图案、墙、踢脚线、床、地毯、家具、发光灯带……

Read the full set in **[docs/prompts-imagegen.md](docs/prompts-imagegen.md)**, or copy a single request from <code>prompts/imagegen/</code>.

### 2 · Modeling — 77 prompts

Each modeling prompt is a production brief, not a one-line description. It contains the task, reference list, an explicit component breakdown, hidden/support geometry that must exist, a **LOD0 triangle ceiling**, UV/material rules, a numbered execution sequence, exclusions, and delivery/acceptance checks.

The budgets range from **48 tris** (skirting board) to **5,500 tris** (the gaming chair). Delivered geometry totals **41,542 tris**.

    ### 任务目标
    只建模 E025「黑色电竞椅」，交付可用于 Blender 制作及 Three.js 游戏场景的独立资产，支持 360° 观察。
    ……
    4. 最终 LOD0 硬上限为 **5,500 tris**。按导出后三角形统计，包含脚轮、扶手、升降柱……

Read the set in **[docs/prompts-modeling.md](docs/prompts-modeling.md)**, or copy one asset from <code>prompts/modeling/E025.md</code>.

### Known gaps in the reference set

- **E011:** only the front extraction was rendered; the source, right and top prompts were authored but not run. The three prompts are still included, marked as unrendered.
- **E015:** intentionally a single flat floor albedo, not a four-view set.
- Most image outputs came back on **white** rather than the requested alpha background. They are published as delivered rather than post-processed.

## How it was made

1. **Read the room.** One 1536 × 1024 reference illustration, split into 77 objects (15 architecture, 10 furniture, 11 electronics, 6 plants, 4 storage, 6 LED strips, 25 books).
2. **Extract with four views.** 305 image prompts, 302 renders. Strict orthographic cameras and a shared W:D:H ratio per object.
3. **Model against a contract.** 77 prompts, one Blender asset each, with triangle ceilings and explicit exclusions.
4. **QC.** Five-view contact sheets per asset, delivered tris counted from the exported GLB, budget comparison, texture and material inspection.
5. **Assemble.** A composite Blender scene; a 3.7 MB web export for the live viewer.

A longer technical write-up, including the view conventions, prompt anatomy and QC procedure, is in **[docs/pipeline.md](docs/pipeline.md)**.

## Repository map

    cabin-77/
    ├─ assets/
    │  ├─ models/E001 … E077/     GLB, BLEND, textures, 5-view sheet
    │  ├─ imagegen-web/E001 …/    302 web reference renders
    │  ├─ thumbs/                 square gallery thumbnails
    │  ├─ scene/cabin-assembled.glb   41.2 MB assembled model
    │  ├─ scene/cabin-assembled.blend 39.6 MB Blender source
    │  └─ scene/cabin-web.glb         3.7 MB web edition
    ├─ prompts/
    │  ├─ modeling/E001.md …      one copy-ready modeling prompt per file
    │  └─ imagegen/E001/…         one copy-ready extraction prompt per render
    ├─ docs/
    │  ├─ overview.html           assembled room: explode, plants, books, i18n
    │  ├─ gallery.html            all 77 source files
    │  ├─ imagegen.html           the reference wall
    │  ├─ assets/i18n.js          EN / 中文 UI switch
    │  ├─ catalog.md              generated per-asset table
    │  ├─ pipeline.md             technical write-up
    │  ├─ prompts-modeling.md     original 77 modeling prompts
    │  └─ prompts-imagegen.md     original 305 image prompts
    ├─ tools/                     build + verification scripts
    ├─ catalog.json               machine-readable manifest
    ├─ reference_scene.png        the source illustration
    ├─ README.md / README.zh-CN.md
    └─ LICENSE / LICENSE-MIT / NOTICE.md

## Data and scripts

<code>catalog.json</code> is the source of truth for the gallery and catalog table. Each asset record includes its bilingual name, category, difficulty, triangle budget and delivered count, GLB statistics, file paths, available reference renders and prompt paths.

Regenerate the generated artifacts from the repository root:

    python3 tools/build_data.py    # catalog.json, docs/catalog.md, split prompts, thumbnails
    python3 tools/build_site.py    # docs/assets/catalog.js
    python3 tools/verify.py        # file/link/count integrity check

Requires Python 3.10+ and Pillow. <code>build_data.py</code> expects the asset tree as published; <code>tools/build_web_previews.py</code> additionally expects the original full-resolution imagegen PNGs (available in the release pack).

## Known limitations

- **Not a game-ready gameplay set by itself.** These are static, unrigged props. Colliders, LODs, lightmaps and engine-specific import settings are not provided.
- **Approximate scale.** Dimensions come from the reference and design ratios, not survey measurements. The room is a stylised 5.8 m diorama, not a real apartment.
- **Reference and provenance.** <code>reference_scene.png</code> was supplied as the visual brief; its upstream provenance is not documented. The models and renders were produced with generative image models and Blender under human direction. See [NOTICE.md](NOTICE.md).
- **Hidden geometry is inferred.** Undercarriage, blocked book edges, wall fixings are design assumptions, documented in the prompts. Expect gaps if you disassemble beyond the camera's original view.
- **The prompts are Chinese.** They are complete originals, not translations. Asset names are bilingual for navigation.

## License

- **Models, textures, renders, reference image, prompts and documentation:** [CC BY 4.0](LICENSE).
- **Scripts and gallery code:** [MIT](LICENSE-MIT).

You may use, remix and redistribute this set, including commercially, with attribution. A convenient credit line:

> “Cabin 77” by MuShan — https://github.com/MuShan-bit/cabin-77 — CC BY 4.0.

Please keep the attribution with redistributed assets and do not imply endorsement. AI-generated material is provided as-is; no warranty of non-infringement is given. See [NOTICE.md](NOTICE.md) for provenance and disclosure.

## Credits

- **Concept, prompts, modelling, QC and assembly:** MuShan ([@MuShan-bit](https://github.com/MuShan-bit)).
- **Tools:** Blender 5.2 LTS, Khronos glTF I/O, Cycles, Apple silicon; image generation per the original production notes (gpt-image-2.5).
- **Web:** the gallery uses [model-viewer](https://modelviewer.dev/); no build step, no tracking.
- **The room itself:** a warm ochre wall, a teal wall, and a window that is always five minutes before sunset.

If you build something with it, open an issue and show me — I keep a list.
