# Pipeline: from one illustration to 77 assets

This document records how the set was produced, why the prompts look the way they do, and where the known deviations are. It is meant to make the result reproducible and auditable, not to present it as fully automated.

## 1 · Scope and split

Input: one 1536 × 1024 reference illustration of a miniature cabin room at sunset.

The room was split into **77 objects** with the rule “a complete, separately placeable object stays whole; anything with an independent material or placement job becomes its own asset”:

| Group | Count | Examples |
|---|---:|---|
| Architecture & environment | 15 | plinth, two walls, skirting, window frame, two panes, blinds, sill, backdrop, door casing, door, handle, floor |
| Furniture & bedding | 10 | shelf, headboard, bed frame, mattress/sheet, pillow, duvet, rug, bookcase, desk, chair |
| Electronics & decor | 11 | clock, mug, lamp, monitor, keyboard, mouse, mat, PC, framed print, pegboard, headphones |
| Plants & planters | 6 | three foliage assets and their three pots |
| Storage & paper | 4 | two boxes, two folders |
| LED strips | 6 | one under-shelf, four bookcase bays, one U-shaped under-bed strip |
| Books | 25 | 4 on the wall shelf, 9 top bay, 4 middle bay, 8 lower bay |
| **Total** | **77** | |

Objects not modelled separately: individual screw threads, keycaps, leaf blades, floorboards or book pages. Those are geometry or texture detail inside a parent asset. Lighting, wall glow and sunset projection are scene effects, not assets.

The split is an interpretation, not a measurable truth. Books on the lower shelf are heavily occluded, two folders are inferred, and the window glass is a plausible addition. These assumptions are written into the prompts and repeated in the catalog notes.

## 2 · Coordinate and camera conventions

Each prompt uses a local object frame:

- **X:** left / right.
- **Y:** front / back.
- **Z:** up.
- **Front:** the face the object presents to the viewer, defined explicitly per asset.
- **Right view:** camera at local +X looking −X.
- **Top view:** camera at local +Z looking −Z.

For the orthographic references:

- Front camera at −Y, image right = +X, image up = +Z.
- Right camera at +X, image right = +Y, image up = +Z.
- Top camera at +Z, image right = +X, image up = +Y.
- All three use the same orthographic scale and canvas, with a world span of 1.25 × max(W, D, H), so the largest dimension occupies 80 % of the frame.
- The bounding-box centre maps to the image centre.
- No perspective, no isometric, no 3/4 angle, no canvas rotation.

The W:D:H numbers in the prompts are design ratios for keeping four views consistent. They are not measurements from the illustration. Real-world dimensions are approximate; see the README.

## 3 · Extraction pass: 305 prompts, 302 renders

Every extraction request is a self-contained prompt. It contains:

1. **Task:** asset ID, name, single image, single view.
2. **Source location:** approximate pixel box in the reference image, used only for identification, never as a crop boundary.
3. **Object description:** shape, construction, colour and material.
4. **Occlusion and completeness:** what must be inferred behind adjacent objects, and what must not be invented.
5. **Local frame and ratio:** orientation of the front face and the fixed W:D:H.
6. **View instruction:** exact camera axis, image axes, orthographic constraint, scale rule.
7. **Style:** the miniature 3D look, neutral studio light, removal of scene lighting and colour spill.
8. **Exclusions:** everything that is not the target object.
9. **Delivery:** one image, RGBA transparency, no ground, shadows, labels, grids or contact sheet.

The same block is written four times per object with only the view paragraph changed. That redundancy is deliberate: each request is independently runnable, so a failed view can be retried without context.

E015 is the exception: one flat top-down floor albedo, with no thickness and no four-view set.

### What actually came back

- 302 of 305 requests were rendered.
- E011 has only the front image; its source, right and top requests exist but were never run.
- Most images arrived on white or near-white rather than transparent. They were not keyed or retouched.
- Several orthographic views of very thin objects (glass, skirting, floor) are almost a line. That is geometrically correct and expected.
- Rejected candidates were not kept in this repository; the published render is the one used for the corresponding model.

## 4 · Modeling pass: 77 prompts

A modeling prompt is a production brief with six fixed sections:

1. **Task goal** — one asset, Blender + Three.js, 360° inspection.
2. **Reference input** — the exact reference renders and the scene context.
3. **Requirements** — visible form and material, component breakdown, hidden/support geometry, budget, topology, UV and texture rules, rig/pose if applicable.
4. **Execution steps** — an ordered, checkable sequence.
5. **Acceptance** — numeric tri ceiling, file format, texture limits, naming, assembly checks.
6. **Exclusions** — everything that must not be delivered.

The triangle ceiling is a hard **LOD0** limit, counted after triangulation and modifiers, including every placed copy inside the asset. The sum of ceilings is 43,792 tris; delivered geometry is 41,542 tris (94.9 %). Budget ranges from 48 tris (skirting) to 5,500 (gaming chair).

Budgets were not applied uniformly. Thin architectural pieces get almost nothing; the budget goes to silhouettes, real openings and assembly detail. That is why the ten furniture assets hold 13,714 tris while the six skirting/LED strips together hold 748.

## 5 · QC

Each asset was checked against four things:

1. **Silhouette and assembly** in the five-view contact sheet: rear three-quarter, front, right, top, front three-quarter.
2. **Budget:** triangles counted from the exported GLB, not from the Blender UI.
3. **Materials and textures:** material count, embedded images, UV sanity, obvious normal or alpha errors.
4. **File integrity:** GLB loads, Blender source opens, all texture paths resolve.

The contact sheets are rendered separately from the exported models and kept with the asset. They are QC records, not marketing renders.

The generated catalog records delivered triangles, budget, material/image counts and file sizes. <code>tools/verify.py</code> re-checks that every path in the catalog exists and that the gallery payload is in sync.

## 6 · Assembly and web export

The cabin assets (E001–E077) were assembled in one Blender scene with a fixed isometric camera and a small studio light rig. That scene produced <code>docs/media/hero.jpg</code>, the assembled room renders, and the release-pack composite.

The assembly is published in two editions:

- **Full fidelity:** <code>assets/scene/cabin-assembled.glb</code> (41.2 MB) and <code>cabin-assembled.blend</code> (39.6 MB). The GLB embeds its textures; the Blender file keeps the assembly, camera and light rig. This is the source of the showcase renders at 1600 px.
- **Web edition:** <code>assets/scene/cabin-web.glb</code> (3.7 MB), a merged export for the <code>docs/overview.html</code> asset library and the companion Three.js project. It prioritises load time over editability: materials are merged, textures are reduced, and object-level material assignments are simplified.

The asset library loads the web edition in Three.js and builds each of the twelve assemblies from its source nodes. You can split an assembly, select a part and swap in another model of the same kind — books, plants and pots, storage boxes or folders. The complete window also has an interactive blind rig ported from the companion cabin. <code>docs/assets/i18n.js</code> provides the EN / 中文 switch. The full experience is the companion cabin site at <code>https://mushan-bit.github.io/cabin/</code>.

The assembled model is best for viewing, staging and quick integration. Use the individual assets for production work.

## 7 · Reproduction

### From this repository

    python3 tools/build_data.py
    python3 tools/build_site.py
    python3 tools/verify.py

Requirements: Python 3.10+, Pillow. The scripts operate on the published asset tree and regenerate the manifest, catalog table, split prompt files, thumbnails and web payload.

### Rebuilding from scratch

1. Run the 305 extraction prompts against an image model with the reference image attached. Keep the output names from the prompt.
2. Review the views; reject perspective, inconsistent scale, missing occluded geometry or added props.
3. Run the 77 modeling prompts in Blender with the corresponding four images attached.
4. Export GLB with embedded textures and save the Blender source.
5. Render the five-view contact sheet with a neutral studio setup.
6. Add the asset to <code>catalog.json</code> (or regenerate it) and check the tri count against budget.

No private service, account or dataset is required. The main cost is iteration time and image-generation quota.

## 8 · Known deviations and open questions

- **E011:** three views never rendered. The model exists; the supporting references are incomplete.
- **E015:** single flat albedo by design; no thickness or side views.
- **White backgrounds:** most extraction renders are not transparent as requested.
- **Scale:** design ratios, not measurements. The room is 5.8 m square in the scene, which is generous for a bedroom.
- **Hidden geometry:** inferred where occluded. Disassembling beyond the original camera view may reveal simplifications.
- **Books:** the lower shelf is the most occluded area; counts and categories are documented assumptions.
- **No LODs, colliders or animation:** the set is static source material, not an engine-ready content pack.

## 9 · File naming

    assets/models/E025/E025.glb            glTF binary, embedded textures
    assets/models/E025/E025.blend          Blender 5.2 source
    assets/models/E025/E025_views.jpg      five-view QC sheet
    assets/models/E025/textures/…          loose texture maps, where exported
    assets/imagegen-web/E025/…webp         web reference renders
    prompts/modeling/E025.md               copy-ready modeling prompt
    prompts/imagegen/E025/…md              copy-ready extraction prompt
    assets/thumbs/E025.webp                square gallery thumbnail
    assets/scene/cabin-assembled.glb        assembled model, 41.2 MB
    assets/scene/cabin-assembled.blend      assembled Blender source, 39.6 MB
    assets/scene/cabin-web.glb              lightweight web edition, 3.7 MB

Reference renders keep the original production filename, for example <code>E025_gaming_chair_source.png</code>. The only transformation applied for the repository is resizing to a 720 px long edge and WebP encoding.

## 10 · Manifest

<code>catalog.json</code> schema, version 1:

- <code>project</code>, <code>generated</code>, <code>reference</code>, <code>imagegen_gaps</code>
- <code>stats</code>: assets, triangles, budget, renders, prompts, textures, GLB bytes
- <code>categories</code>: id, English/Chinese name, count
- <code>assets[]</code>: id, bilingual name, category, difficulty, budget, tris, verts, file paths, GLB statistics, available reference renders, modeling prompt path
- <code>scene</code>: assembled model paths, GLB statistics, footprint and the external cabin experience URL

The gallery and the markdown catalog are both generated from this file. If a field is missing, the generator fails rather than silently dropping a link.
