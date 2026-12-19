# Stage 1.4 · Visual Asset Library

18 December 2026 · Private Studio · Simon’s visual review pending

The Assets navigation item opens a gallery with counted filters, categories, search, sorting, a remembered list view and a separate Planning list. Open an asset to manage pictures, compare up to three views, inspect files, review a version or follow associations. [Simon’s guide](ASSET_LIBRARY_GUIDE.md) covers the everyday workflow. No change to the game checkpoint.

## Reconciliation

The pre-change [Studio ZIP](backups/pre-stage-1-4-2026-12-18T19-04-22-744Z.zip) and adjacent JSON inventory are ignored local files. Unpacking the ZIP reproduced the starting records. Counts refer to this inspection. Counts of files refer to distinct paths, so an editable source and a runtime copy can both count.

| Measure | Before | After |
| --- | ---: | ---: |
| Records | 264 | 268 |
| Assets | 91 | 95 |
| Ideas | 17 | 17 |
| Associations | 942 | 950 |
| Directed prerequisites | 3 | 3 |
| Confirmed integration | 39 | 43 |
| Recorded visual approvals including later evidence | 8 | 10 |

The 52 historical asset records include 50 entries from the Stage 2.4 production checklist and two groups of earlier HUD and menu captures. The checklist describes proposed assets and sets, sometimes alongside prototypes. 39 entries remain in Planning. The 13 with evidence and the 43 other assets give 56 production entries, including reference sets and shared assemblies. Earlier names, sources, decisions, workflows, bodies and links survive. Suggestions in Planning use associations and overlapping name words. A match is a reason to inspect, never a merge.

- The six numbered Silver Birch pictures belong to the existing birch collection. Four new records for Full, Leaning, Thin and Young link to that collection and the existing tree system. Each has the documented source GLB, Blender working file, runtime model, maps and instantiated scene. The tree index, Game progress and village instances establish integration and an outstanding F5 review. Individual picture assignments remain open. The gallery uses each model’s own rendered preview.
- The Art tree index, Art workshop overview and Game progress explicitly record 2.10.6b F5 acceptance for both English oaks. Each has a separate evidence entry and a fingerprint of the model at reconciliation. The date and reviewer were left unspecified. Prior paused notes and the paused task remain. This evidence does not approve other trees or Studio.
- Dave’s rig and animation library stay distinct. Nigel’s earlier Blender and partial live reviews do not resolve the movement review. The pump and both troughs share an assembly. Temporary integration, technical test results and prior assembly approvals do not confer F5 approval. Procedural flowers retain their separate status from meadow grass. The village greybox is distinct from the earlier building proposals.
- A bounded scan saw 515 eligible paths, including 105 reference images, 11 screenshots and 84 model or working files. Animation FBXs count separately. 55 records matched files. There are 483 distinct indexed paths including historical files and supporting scripts outside the normal discovery set. All were available. 42 additional files in 40 groups have no confident target, including material resources, icons, menus and older scenes. They remain unassigned. No production source was edited or moved.
- 116 picture derivatives and 24 model previews were generated. 48 production cards have a picture or model preview. Eight use category placeholders. Reference sets can be shared and multiple files may describe one asset.

## Records and progress

Record JSON remains authoritative. New fields are optional. `assetCategory` and `tags` leave existing classifications intact. Known IDs supply fallback classifications and friendly names. Ambiguous assets use Other. Custom categories live on records. `displayName`, `assetDescription` and `assetNotes` can separate editable prose from technical history in the original body. `variantGroup` groups separate IDs and `preferred` records a manual preference. `catalogued` dates a library addition. No original creation date was inferred from file or reconciliation times.

The API combines legacy Art and Game paths and file arrays with `media` entries keyed by portable path. Entries may include role, original name, SHA-256, upload time, reference type, caption, source, lighting, stage, capture date and review notes. `cover` is the selected path. `unlinked` excludes associations without removing original files or erasing legacy evidence. `verifiedPaths` and `missingFiles` record checks. The on-screen check reads current availability. Use **Check files** to record changed evidence before handoff. The standalone exporter uses records only.

| Display | Evidence |
| --- | --- |
| Planning list | Historical without production opt-in, files, integration or approval. Keeping for later preserves this list. |
| To create · 0 | Production entry without recorded work or integration. Manual creation starts proposed with an ideas workflow and no assumed relationships. |
| In progress · 7 | Production activity, materials or files without a later status, or a request for changes. This includes working studies. |
| In game · 43 | Explicit `inEngine` evidence. Game paths alone do not count. |
| Awaiting review · 35 | Review workflow, manual readiness or a changed reviewed model without a current acceptance or outstanding request for changes. |
| Approved · 10 | Prior explicit visual flag or accepted appearance review for the checked version. |
| Needs attention · 0 | Conflict or a previously verified missing path. A disconnected root is reported separately. |

Counts overlap. Integration remains visible in detail when a review or attention badge takes precedence. **Add to production** sets `production` separately from historical provenance. Reviews append to `appearanceReviews` with verdict, reviewer, time, version, selected screenshots and notes. A hash over model content prefers runtime versions, falling back to source models. Changing a timestamp alone does not invalidate approval. A content change flags a new review and preserves the earlier review. **Needs changes** offers a linked task without creating one automatically. Other integration and creative fields stay independent.

## Storage and discovery

Only explicit image uploads write to Art. A verified existing asset folder can receive References or Screenshots. Otherwise Studio uses `Art/Studio Uploads/<category>/<name>-<stable-id>/` with the corresponding subfolder. The stable ID remains the association key. The sibling directories must be real folders. Reconnect moved storage by restoring the same sibling layout and relative names, then check files and inspect new suggestions.

Uploads accept PNG, JPEG and WebP, up to 30 files and 60 MiB per request, 24 MiB per image, 48 megapixels and 12,000 pixels on either axis. Sharp checks actual format and decodes the image. Originals retain their bytes. SHA-256 detects duplicates on this asset and within the batch. Exclusive temporary files and no-replacement hard links publish originals on supported filesystems. A failed record commit can leave an unlinked original. Reconnect it through discovery. No cleanup deletes an Art original.

Loopback, host, origin, write header, revision and snapshot checks remain. Indexed file routes restrict roots and extensions, reject traversal, links, junctions, reserved names and unsafe paths, and verify real paths. Windows folder opening uses the verified parent and fixed Explorer executable without a shell. Copy location gives a portable path. Scan runs only on request, skips hidden, generated, backup, history and test directories and stops at depth 12 or 24,000 entries. Indexed paths are recognised first. Normalised names, IDs and unique known folders suggest owners. Review the grouping before accepting. Ignore applies to this scan. Existing paths remain indexed on repeat scans. Texture maps are excluded from automatic artwork.

Covers prefer a manual choice, main concept, reference, screenshot, preview and finally a category icon. Lazy WebP derivatives in ignored `.local/thumbs` regenerate from the originals. Run `node scripts/model-previews.mjs` from Studio with Edge installed to rebuild static Game model previews. This uses Studio’s own WebGL renderer. The on-demand preview supports embedded uncompressed indexed GLB triangles with normals up to 64 MiB and two million triangles. Rigged characters, external buffers, compressed meshes and unsupported formats remain downloads. The view uses simplified lighting and materials. It cannot establish in-game appearance.

## Backup and handoff

Studio ZIP v2 contains JSON records, the historical Studio archive including its images, and saved recovery settings. Restoring v1 or v2 never writes Art or Game. External originals, models, screenshots and cached derivatives are excluded. At inspection Art Git tracked only README.md. Keep independently verified, dated copies of both sibling folders. **Export artwork backup** saves the selected asset’s indexed pictures plus a JSON manifest with original paths and content hashes. The ZIP limit is 128 MiB per selection. Use a full folder backup for larger sets. Tripo ZIPs contain the selected references and manifest. No cloud or automatic transfer.

The short handoff summarises production, review and known issues. Full context includes category, progress, variant, picture count, file metadata and review evidence without binary payloads. Chat suggestions use the existing preview and merge flow. For example, a new proposal can use

```json
[{"id":"asset-unique-name","kind":"asset","title":"Your asset name","body":"","decision":"proposed","workflow":"ideas","source":"ChatGPT suggestion","assetCategory":"Other","links":[]}]
```

Use only the stable ID and intended changes for updates, for example `[{"id":"asset-unique-name","assetNotes":"Check the silhouette."}]`. Omitted fields survive. Arrays replace whole arrays. Leave media and reviews out of ordinary text suggestions. Use the explicit review controls for appearance decisions.

## Verification

Type checking, production build, nine API and recovery tests, desktop and mobile Edge smoke suites, both launch modes, standalone context checks and the reconciliation audit passed. Automated edits, upload failures, a junction test and restoration used disposable folders. Browser inspection covered the gallery, filters, list, name-only creation, multiple references, screenshots, editing, cover, archive, restore, approval, changes, comparisons, keyboard viewer and the bench GLB. The Windows folder button was left uninvoked to avoid opening an Explorer window. The development launch check reported an occupied hot-reload socket. Both HTTP launches succeeded. Simon’s visual sign-off remains open.
