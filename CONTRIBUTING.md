# Contributing

Thanks for looking closely.

## Good first contributions

- **Correct a prompt.** If a prompt contradicts the delivered asset, or a measurement/reference path is wrong, open an issue with the asset ID.
- **Report a broken link or file.** The catalog and gallery are generated; broken paths are bugs.
- **Improve the viewer.** Accessibility, mobile layout and WebGL fallbacks in <code>docs/</code> are welcome.
- **Add a render or usage example.** Please keep the CC BY 4.0 attribution and avoid adding third-party assets that cannot be redistributed.

## Ground rules

- Keep the set self-contained: no external textures, fonts or model files with unclear licences.
- Do not regenerate an asset without updating <code>catalog.json</code>, the contact sheet and the relevant prompt. The triangle count and budget must stay honest.
- Preserve the original Chinese prompt text. If you add a translation, put it beside the original rather than replacing it.
- One logical change per pull request; describe what changed and how you verified it.

## Regenerating

From the repository root:

    python3 tools/build_data.py
    python3 tools/build_site.py
    python3 tools/verify.py

<code>build_data.py</code> rewrites <code>catalog.json</code>, <code>docs/catalog.md</code>, the per-request prompt files and gallery thumbnails. <code>build_site.py</code> regenerates <code>docs/assets/catalog.js</code>. Do not hand-edit generated files.

## Licensing of contributions

By contributing, you agree that your contribution is licensed under CC BY 4.0 for assets, prompts and documentation, and MIT for scripts — matching the repository.
