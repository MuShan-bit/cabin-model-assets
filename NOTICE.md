# Notice, provenance and AI disclosure

## License scope

- Models, textures, reference renders, the reference illustration, prompts and documentation: **CC BY 4.0** (see [LICENSE](LICENSE)).
- Scripts and web gallery code: **MIT** (see [LICENSE-MIT](LICENSE-MIT)).
- Attribution example: “Cabin 77” by MuShan — https://github.com/MuShan-bit/cabin-77 — CC BY 4.0.

The licences cover the material as published here. They do not grant rights in third-party trademarks, fonts or other material that may appear incidentally.

## How the material was produced

This set was produced with generative image models and Blender under human direction:

1. A reference interior illustration (<code>reference_scene.png</code>) was used as the visual brief.
2. Image-generation prompts produced extraction renders for each object (source angle, front, right, top).
3. Modeling prompts describing geometry, budgets, materials and exclusions were executed with Blender and AI coding agents.
4. Models were inspected, assembled and exported to glTF.

The prompts are published in full so that the process can be audited and repeated. Human decisions include the asset split, the prompt contracts, the acceptance criteria and the final selection of outputs.

## Reference illustration

<code>reference_scene.png</code> was supplied as the visual brief for this set. Its upstream creator, licence and generation history are not documented in this repository. It is included for context and reproducibility.

If you are a rights holder and believe this file, or any asset derived from it, should not be distributed, please open an issue and we will address it promptly.

## Assembled scene and web edition

<code>assets/scene/cabin-assembled.glb</code> (41.2 MB) and <code>cabin-assembled.blend</code> (39.6 MB) are the full E001–E077 composite: the GLB has embedded textures, the Blender file keeps the assembly, camera and light rig. The composite is also included in the v1.0.0 release pack.

<code>assets/scene/cabin-web.glb</code> (3.7 MB) is the merged, web-optimized export used by the companion Three.js project 木杉的数字小屋 and by the <code>docs/overview.html</code> room overview. It differs from the individual source files in topology, texture resolution and material merging. For editing, use the per-asset files or the assembled Blender source.

## Transparency of the image references

The extraction prompts requested a true RGBA transparent background. Many model outputs were delivered on white or near-white instead. The published WebP files preserve what was delivered; they are not chroma-keyed or otherwise edited. The E015 floor albedo is opaque by design.

## E011 and E015

- **E011** has one render (front). The source, right and top prompts exist but were not rendered.
- **E015** is a single flat floor albedo by design, not a four-view set.

## No warranty

The material is provided “as is”, without warranty of any kind. No representation is made that the assets are free of third-party rights, fit for a particular purpose, or suitable for a specific platform. You are responsible for your own legal and technical review before commercial use.

## Contact

Open an issue at https://github.com/MuShan-bit/cabin-77/issues.
