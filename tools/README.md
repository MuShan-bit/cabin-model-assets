# Tools

- **build_data.py** — parses the two prompt collections, scans the asset tree, counts triangles from the GLBs, writes <code>catalog.json</code>, <code>docs/catalog.md</code>, all per-request prompt files, and (when missing) gallery thumbnails.
- **build_site.py** — injects the catalog into <code>docs/assets/catalog.js</code>, the single data payload used by the gallery and reference wall.
- **build_web_previews.py** — regenerates the 720 px WebP reference renders from the original PNG exports (set <code>CABIN_IMAGE_SOURCE</code>).
- **verify.py** — checks counts, budgets, files, local links and the generated payload.

Run from the repository root with Python 3.10+ and Pillow. The scripts expect the published asset layout; they do not re-render Blender files.
