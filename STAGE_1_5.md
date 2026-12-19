# Stage 1.5 · Art Folders and the Asset Library

Awaiting Simon’s visual approval. Game development remains paused at the existing checkpoint. The wall package is reference material. No instructions in Art were executed.

## Everyday workflow

Open **Assets → Art Folders → Environment → Boundaries → Wall_2.11.1**. The two PNGs and `CODEX.md` are available without importing, registering or matching anything. [Simon’s guide](ASSET_LIBRARY_GUIDE.md) covers Tripo, copying instructions and optional production tracking.

The first visit opens Art Folders. Studio remembers the view, folder, layout and scroll position per browser. Home shows the latest discoveries and a link to all of them. Search covers names across Art. Folder counts include visible files in descendants and immediate subfolders. Technical files are opt-in. Cards load previews lazily, with more results available in batches of 80 per section.

## Discovery and privacy

The local API enumerates the sibling Art tree on first access. It checks folder timestamps on subsequent requests, reusing unchanged listings except for the current folder, recent copies and retries. It polls every 3.5 seconds while Art Folders is visible and checks again on navigation and focus. Refresh forces a new listing. Unchanged responses carry a version only. Discovery reads file metadata without decoding models.

Studio stores first-seen times by relative path in `.local/art-index.json`. Initial paths have no recent timestamp. Replacing a file in place keeps its first discovery time. Moving a file to a new path counts as a discovery. Removing the cache resets the baseline. Local thumbnails in `.local/thumbs` use path, size and file timestamps. Neither cache is part of the Studio backup or handoff.

The browser serves only approved extensions under Art. Requests for originals, thumbnails, text, ZIPs, path copying and Explorer validate the path on use. Links, junctions, hard-linked files, traversal, hidden metadata, temporary names, executable scripts and unapproved extensions are excluded. Explorer uses a fixed Windows executable with a checked directory argument and no shell. Only explicit copy actions request absolute paths. Browsing never writes to Art, Game or production records. The existing separate upload workflow still requires an explicit save.

## Previews and limits

- PNG, JPEG and WebP use the shared Sharp thumbnail checks, including 24 MiB, 48 megapixels and 12,000 pixels per dimension. If a file is still copying, wait for the next refresh. Originals are served directly. ZIPs retain original bytes for up to 500 images totalling 128 MiB from one folder.
- Models use existing cached previews when available. Opening a GLB requests the existing WebGL preview for compatible embedded static meshes up to 64 MiB. Rigged, external or compressed models and other production formats such as Blend, OBJ, GLTF and FBX are available to download.
- UTF-8 Markdown and text preview up to 2 MiB. Markdown has no active links, external images or executable HTML. Copy uses the original text. PDF and larger documents are download-only.
- File roles and cover choices are suggestions. Use **Show technical files** to find supporting maps and metadata. An item can be browsable even if the stricter production path rules prevent linking it.

## Production and recovery

**Add to Asset Library** suggests matches, including the existing Wall Stone Straight A planning record. Saving requires an explicit preview and confirmation. New file associations use the existing revision, schema, review and backup checks plus validation of Art paths, duplicate names and previously linked files. **Asset Library → More options → Advanced asset management → Review file associations** retains advanced matching for both repositories.

Managed artwork shows user labels before filename suggestions. Secondary actions sit under the three dots. Approval history remains available through the detail page. Approved versions offer **Review again**. Primary production files precede collapsed supporting files, and related versions use cover cards.

The pre-change recovery file is `backups/pre-stage-1-5-2026-12-18T19-53-07-724Z.zip`. It uses Studio’s existing format 2. Restore through the Handoff preview. Keep original artwork, Game and Studio application code backed up separately.

## Verification

The recovery reader reproduced all 268 records. All 303 record and archive files matched the backup byte for byte, including 95 assets, 17 ideas, 499 file associations, 950 links and three prerequisites. The ten approved assets and existing review history were retained. The reconciliation audit checked 69 stages and 373 distinct files.

Run `node scripts/context.mjs`, `node scripts/check-reconciliation.mjs`, `npm.cmd run build`, `npm.cmd test` and `npm.cmd run smoke` with the local servers stopped for the launch checks. The folder browser tests require the real Wall package and the existing Water Pump history GLB. All writes for discovery and linking tests use disposable fixtures under Studio.

Edge checks cover the real folder, both full-resolution PNGs, original and ZIP bytes, desktop and phone layouts, navigation, search, the Water Pump preview and the exact original Markdown passed to the clipboard API. The test intercepts clipboard writes to preserve the user's clipboard. It does not paste into Codex or launch Explorer. Fixtures exercise the baseline, focus and timed updates, technical files, path and junction rejection, duplicate protection, record linking and a directory containing over 350 files.

The production build, type checking, all nine Vitest cases and the full browser smoke suite passed. The Art Folders suite passed again against the running production server. The general navigation fixture without an Art sibling reported the expected unavailable-folder response. Vite warned that its hot-reload port 24678 was occupied during the development launch check. Both HTTP launch checks and read-only import previews passed.

Local review screenshots are in `.local/` as `art-home.png`, `art-environment.png`, `art-boundaries.png`, `art-wall.png`, `art-viewer.png` and `art-codex.png`.
