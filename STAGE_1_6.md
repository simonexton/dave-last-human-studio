# Stage 1.6 · Asset import and production workflow

Awaiting Simon’s visual approval. The game checkpoint is unchanged. No limestone wall development, Godot session, automatic registration, approval or integration took place.

## Everyday use

[Simon’s guide](ASSET_LIBRARY_GUIDE.md) walks through ZIP import, model upload, screenshots, Codex and artwork handoff. Open **Assets → Art Folders**. Import ZIP, Upload files and New folder are available above the breadcrumbs. The folder picker starts at the current location. It supports navigation, explicit folder creation, a last-destination shortcut and a final destination preview. Creating a folder is an independent action and the folder stays if you later cancel a file selection.

The import preview shows sample pictures and counts. A single package wrapper becomes the suggested folder name. When there are loose root files, Studio uses the ZIP stem. A lone conventional content folder such as Design stays inside the package. Unneeded OS metadata is skipped. Existing destinations offer an open action, a different destination or a new version. Only the trailing _V number is incremented. When files already exist, Studio compares sizes and SHA-256 content for matching package paths. Additional files such as finished models remain in place. There is no destructive overwrite or automatic merge.

The package view recognises imported packages and conventional directories or documents without a production record. It brings together design views, labelled Tripo references, downloads, comparisons, screenshots and model previews. The standard folder view remains available for nesting, technical files and individual file actions. Recently added groups package contents discovered together. Later additions in recognised package sections update the same card. Unrelated additions remain visible separately. Models default to Source, captures to Screenshots. Originals retain their bytes. Tripo remains an external manual step.

## Local storage and recovery

The verified pre-change backup is `backups/pre-stage-1-6-2026-12-18T20-24-56-004Z.zip`. Use the Handoff restore preview. A Studio ZIP covers records, associations, historical archive, recovery message and the new artwork settings. **Back up Art and Game separately.** Neither ZIP import nor uploading a model puts its external original into the Studio backup.

Studio keeps confirmed guide versions and relative package locations in `artwork.local`. The optional artwork section in format 2 backups is validated, previewed and included in the restore digest. Older backups without these settings leave current artwork settings intact. First discovery and thumbnails remain regenerable caches in `.local`. Browser preferences such as the last destination stay in local storage.

Copy instructions for Codex verifies the package directory and adds its absolute location only to the clipboard handoff. Copy original Markdown omits the heading. The document viewer renders untrusted Markdown without HTML, external images or active links. No package document runs automatically.

Opening ARTWORK_GUIDE.md offers a separate preview and confirmation. Check the raw text before promoting a guide. Previous versions remain available to review and reuse in Handoff. Both primary exports include a concise miniature artwork workflow. FULL_CONTEXT.md also includes the confirmed guide inside a fenced reference section. Handoff offers a separate ARTWORK_GUIDE.md download when configured. The exporter stays dependency-free. No real guide was selected during implementation.

## Safety and limits

- Use the supplied Node 22 LTS runtime and `npm.cmd ci` on a fresh installation. The API uses yauzl for lazy ZIP reading and Sharp for image checks. Raw transfers require the existing loopback host, matching origin and Studio request header. The binary exception is limited to the transfer route.
- ZIP input is limited to 500 MiB, 1,000 entries, 2 GiB unpacked and a maximum per-entry compression ratio of 200 to 1. Use unencrypted stored or deflated ZIPs without nested archives, scripts, links or unusual entry metadata. The server checks local and central headers, sizes, duplicate paths, entry overlaps, case conflicts and CRCs. Streaming extraction enforces actual byte counts.
- Loose uploads allow 1,000 files and 2 GiB total. Per-file limits are 24 MiB for images, 2 MiB for UTF-8 Markdown or text, 64 MiB for GLTF and MTL, and 1 GiB for GLB, FBX, OBJ, BLEND, PDF and referenced BIN files. Images retain the existing 48-megapixel and 12,000-pixel limits. GLB JSON chunks are limited to 16 MiB. The interactive preview remains limited to compatible static, embedded GLBs up to 64 MiB.
- Validation includes image decoding, GLB structure, GLTF metadata, relative references, OBJ and MTL syntax and format signatures for FBX, Blender and PDF. These checks do not certify arbitrary third-party files as trustworthy. Keep dependent resources together in a ZIP. Use plain relative resource names. Complex material options and external links may be rejected. PDFs remain download-only.
- Preview uploads are staged under opaque names in Studio’s `.local/imports`. Up to six active jobs are allowed. Idle previews expire after 15 minutes. Only selected samples are decoded for ZIP preview. Full extraction waits for confirmation. Files are checked in staging, then published with exclusive creation after revalidating Art directories. On handled failures Studio rolls back its own new entries and removes temporary data. Existing originals are never replaced. Allow space for the archive, staging and final copies. A forced process stop or power failure can leave temporary or partial files. Review interrupted destinations before trying again.
- Guide text is limited to 128 KiB per version and settings to 8 MiB total. The project guide is an independent copy. Do not include secrets, absolute paths or asset-specific directions.

## Verification

The original package under `Art/Environment/Boundaries/Wall_2.11.1_V2` contained Design, four directional Tripo references, CODEX.md and ARTWORK_GUIDE.md. Browser tests read the real package and used a disposable mirrored structure with sample documents and a generated triangle GLB for write tests. The tests capture clipboard payloads without replacing the user’s clipboard or contacting Game Codex.

All 303 record and archive entries matched the pre-change ZIP byte for byte. The 268 records include 95 assets, 17 ideas, 10 approved assets, 499 file associations, 950 links and three prerequisites. Preflight and final inventories matched for 719 Art and 519 Game files using relative names, sizes and timestamps, excluding Git internals, Godot cache and links. The Wall package bytes were also hashed.

Run `node scripts/context.mjs`, `node scripts/context.mjs --check`, `node scripts/check-reconciliation.mjs`, `npm.cmd run build`, `npm.cmd test` and `npm.cmd run smoke`. Launch tests use temporary loopback ports. The development server shares its HTTP port with hot reload to avoid collisions. The browser suite expects the V2 Wall package and existing Water Pump history model.

The production build, TypeScript check, all 11 Vitest cases and the browser smoke suite passed. The final targeted browser checks also verified screenshot comparison, one package card after model and screenshot additions, and separate development and production launches. A 65 MiB GLB uploaded intact beyond the interactive preview limit. Reconciliation covered 69 stages and 373 distinct files. The general navigation fixture without a sibling Art folder exercises the unavailable-folder response.

Local review screenshots under `.local` use the prefix `workflow-` followed by import, preview, destination, complete, overview, tripo, model, handoff, mobile or mobile-import and the extension `.png`.
