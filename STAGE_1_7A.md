# Stage 1.7a — Artwork management and version control

Awaiting Simon’s visual approval. See the [Art Folders guide](ASSET_LIBRARY_GUIDE.md#manage-artwork-and-versions) for everyday steps.

## What changed

- Art Folders card menus offer rename, move, duplicate, new version, archive and bin actions. More options holds path, Explorer and technical details. The move picker shows exact folder names to distinguish versions.
- Matching sibling packages share a card by default. The name and stage must match before a final _V number. The highest active number opens unless a different current version was chosen. Files & folders shows individual items. Comparison covers concepts, directional references, screenshots and compatible models.
- Archive hides paths in Studio. The separate Artwork Bin keeps originals in Art/.studio-art-bin with unique IDs, relative paths, dates, file sizes, SHA-256 checksums and restorable settings. Only an individually confirmed bin deletion removes artwork permanently. There is no scheduled cleanup.
- Current, archived and newly created version paths and bin receipts travel with artwork settings in Studio backups. Older settings remain readable. Restoring a ZIP only restores Studio data. Back up the entire Art directory including the hidden bin separately, as well as Game.

## Implementation and recovery

The management routes in management.mjs require a fresh preview and confirmation. art-storage.mjs validates paths and inventories the selected tree. Copies are staged with exclusive creation, checked for free space and verified before publication. art-links.mjs checks managed references, protection flags and declared resources. A move can update eligible paths without assigning approvals. Copies do not clone production records.

The local operation journal in `.local/art-operation.json` prevents further writes while a change is unresolved. Use **Check and recover** after interruption. Studio compares saved state and file hashes before resolving an interrupted move. It can retain incomplete copies in the bin for inspection. If files or metadata conflict, or permanent deletion stopped partway through, preserve the journal and backups for manual reconciliation. Do not remove the journal just to bypass a warning.

Close editing applications before changing files. Avoid simultaneous external edits. Studio cannot establish every dependency in a Blender file, script or free text. It does not rewrite those files. Archive in place when uncertain. Locked files, linked resources, ambiguous names and protected production references may preclude physical changes. Individual file moves need a filesystem supporting hard links.

## Verification

The verified pre-change backup is `backups/pre-stage-1-7a-2026-12-19T12-59-24.zip`. Compared 306 record and archive entries and the artwork settings against it. All were unchanged, including 271 records, 98 assets, 11 visual approvals and 580 file associations. The before and after inventory of 1,620 Art and Game files matched by path and SHA-256. Repository internals, engine caches and symbolic links were excluded.

The production build and TypeScript checks passed. All 18 automated tests passed. The four management tests cover file and package changes, conflicts, model paths, associations, safety guards, interrupted moves, backup restoration, stale previews and changed bin contents. The browser suite exercises desktop and mobile workflows including version preference, switching, comparison, archive, bin, restoration, confirmed deletion, ZIP import, guided Tripo, Handoff and launch.

Write tests use disposable fixtures in Studio, including copied reference art, a mirrored second deckchair concept, a test GLB and a placeholder Blender file. File integrity checks cover moves and restores. No Godot or Blender session was needed.

## Local visual review

[Card menu](.local/management-menu.png) · [Rename](.local/management-rename.png) · [Destination picker](.local/management-picker.png) · [Move preview](.local/management-move.png)

[Version group](.local/management-group.png) · [Selector](.local/management-selector.png) · [Comparison](.local/management-compare.png)

[Archived artwork](.local/management-archives.png) · [Artwork Bin](.local/management-bin.png) · [Restore](.local/management-restore.png) · [Mobile](.local/management-mobile.png)
