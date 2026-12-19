# Stage 1.6b · Navigation and usability fixes

Awaiting Simon’s visual review. The game checkpoint and existing approvals are unchanged.

## Using Art Folders

**Assets**, **Art Folders** and **Home** open the full Art root at the top, even when already selected. These actions clear the search, temporary selections, technical filter and expanded recent list. The illustrated home page shows recent additions, top-level folders and supported root files. Use parent breadcrumbs to jump up the tree. Browser Back and Forward retrace folder visits within Art Folders, with scroll restoration on Back.

Grid or list and each package’s **Overview** or **Files & folders** choice are remembered in this browser. Card labels use a single associated asset name when available, otherwise a readable folder name. Recognisable stage and version suffixes appear separately. Tooltips and breadcrumbs retain real paths and names. No files are renamed.

**Docs → ARTWORK_GUIDE.md** opens a readable preview. Studio identifies an exact match with the current saved guide. Choosing a different guide requires a separate confirmation. The [asset guide](ASSET_LIBRARY_GUIDE.md) covers import, reference downloads, model uploads and handoff.

## Package detection and limits

The six organisational folders Docs, Scripts, Scratch, Environment, Characters and Tools at the Art root use directory listings. Markdown alone never creates an overview. Studio looks for a saved import location with artwork or models, Tripo images alongside Design or References images, or artwork with a model in the folder or recognised production sections. Empty directories and technical images alone are insufficient. Unconventional layouts without this evidence remain browsable as files. Artwork and model uploads do not require Tripo.

Recently added groups package contents discovered together and subsequent additions in common production sections. The root listing still includes every top-level directory. Empty folders retain the creation and upload controls. When only supporting files are hidden, Studio explains how to reveal them. Refresh reports whether the folder changed.

## Verification

The recoverable Studio backup is `backups/pre-stage-1-6b-2026-12-18T21-22-39-460Z.zip`. All 303 record and archive entries matched byte for byte, including 268 records, 95 assets and 10 visually approved assets. Artwork settings including the existing guide also matched. Keep separate backups of Art and Game.

- TypeScript and production build passed with `npm.cmd run build`. All 11 Vitest tests and the full `npm.cmd run smoke` suite passed.
- `tests/navigation.mjs` covers A–H, including both active navigation buttons, returning from Ideas, search reset, all six top-level folders, Docs, the four Wall directions, history, scroll, per-package view memory and responsive layout. The live production page recognised the existing Docs guide.
- Regression checks covered ZIP import and duplicate protection, uploads, folder creation, image and GLB previews, Codex clipboard contents, guide confirmation, Stage 1.6a recovery, all three individual downloads, ZIP contents, starting message persistence and backup restoration. Write and restore scenarios used disposable fixtures. The unavailable-Art response in the general smoke test is expected for its isolated fixture.
- No Game or original Art changes, Godot launch, commit or push.

## Local review screenshots

[Home](.local/nav-home.png) · [Docs](.local/nav-docs.png) · [Wall overview](.local/nav-overview.png) · [Files & folders](.local/nav-files.png) · [Mobile navigation](.local/nav-navigation.png)
