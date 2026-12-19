# Stage 1.7 · Guided Tripo workflow and 3D model management

Awaiting Simon’s visual approval. No model was selected or approved in the real project.

## Start here

Use [Simon’s guide](ASSET_LIBRARY_GUIDE.md) to inspect **Assets → Environment → Dave’s Deckchair**. Studio identifies an existing GLB and the separate Blender source. References start collapsed when the displayed GLB has verified geometry. Choose **View Tripo references** to see the export settings and instructions. For a new package, share [TRIPO.json](TRIPO.json) with the [schema](TRIPO_SCHEMA.md). The example uses a narrower budget than the real package.

**Use this model for Codex** records a relative path for that package. Selecting another version to view leaves the saved choice intact. A missing preference blocks copying until Simon chooses a replacement. Without a saved preference Simon can still copy artwork instructions before starting a Blender model. Copying rechecks local paths and includes the complete original Markdown. Studio sends no files to external services.

## Storage and safeguards

The pre-change recovery ZIP is `backups/pre-stage-1-7-2026-12-19T12-44-41.zip`. Artwork settings contain optional project defaults and package overrides including preferred paths. They use the existing backup format, restore preview and stale-change checks. External originals stay outside Studio backups. Keep separate copies of Art and Game.

Only an exact root TRIPO.json is accepted for JSON imports. It is checked as data before publication. Show technical files to inspect the original. Invalid existing configurations show a warning and fall back to Studio recommendations. The supplied general artwork standards and both generated chat exports describe the optional format. Simon’s saved guide and previous versions are preserved.

## Inspection limits

Studio reads GLB 2 metadata locally and validates supported position and index ranges. It counts triangles from list, strip and fan primitives, sums instances in the selected scene and reports unique mesh geometry separately. Vertex totals count position entries per primitive. Texture sizes come from supported embedded images. Caches are bounded in memory and use the file identity, size and timestamps. A model still is cached in the browser after an explicit preview. Until then a labelled artwork reference may appear.

Unsupported extensions, compressed or malformed geometry, ambiguous scenes and index data beyond the 64 MiB inspection budget can prevent verification. External textures are never fetched. Embedded texture inspection is limited to 32 images and 32 MiB total. Interactive preview retains the existing 64 MiB static GLB limit and renderer compatibility checks. A budget indicator cannot establish visual quality or gameplay performance.

## Checks and local screenshots

The real Deckchair GLB has 8,992 scene triangles across two meshes, five materials and no textures. Its provisional furniture target is 5,000–15,000. No retopology is suggested. The Campervan and limestone wall also passed inspection and browser checks.

The production build, TypeScript validation, 14 automated tests and full browser suite passed. Browser checks include 1366 × 768, 1920 × 1080, 2560 × 1080 and 390 × 844. Write tests used disposable copies, including the missing model, multiple versions, low budget and backup restoration scenarios. All 306 record and archive entries matched the pre-change ZIP, including 271 records and 11 visual approvals.

[Awaiting generation](.local/guided-awaiting.png) · [Existing model](.local/guided-existing.png) · [Export settings](.local/guided-settings.png) · [Retopology example](.local/guided-retopology.png) · [Versions](.local/guided-models.png) · [Codex](.local/guided-codex.png) · [Mobile](.local/guided-deckchair-390.png)
