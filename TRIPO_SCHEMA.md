# Optional TRIPO.json · schema version 1

Share [the example file](TRIPO.json) with ChatGPT. Request one UTF-8 JSON object named exactly `TRIPO.json`, beside `CODEX.md` in the artwork package. A single outer ZIP folder is fine. Maximum size is 32 KiB. Omit unknown recommendations. Only `schemaVersion` is required. Extra keys, nested scripts, Markdown fences, comments, nulls and other JSON files are unsupported. Studio reads data only.

| Field | Accepted value |
| --- | --- |
| schemaVersion | Integer 1 |
| assetName | Plain text, 1–120 characters |
| category | One of the exact category names below |
| generationMethod | `multi-view`, `single-image`, `text-to-3d` or `Blender` |
| exportFormat | `GLB`, `GLTF`, `FBX` or `OBJ`. Prefer GLB for model inspection. |
| retopology | `if_above_target`, `always` or `never` |
| targetTriangles | Object with integer `maximum` from 1 to 100,000,000 and optional integer `minimum` from 0 to the maximum |
| topology | `triangle` or `quad` |
| textureResolution | Integer pixels, one of 512, 1024, 2048, 4096 or 8192 |
| pbr, rigging, animation | Each is a JSON boolean, true or false |
| suggestedFilename | A single filename of up to 128 characters ending in .glb, .gltf, .fbx or .obj matching the export format. Start with a letter or digit. Letters, digits, spaces, hyphens, underscores, apostrophes and dots only. Avoid reserved device names. |
| notes | Up to 16 plain text strings of 1–320 characters each |

Use non-blank text without control characters or angle brackets. Keep local paths, credentials and personal details out of the file. Reviewed settings saved in Studio take precedence over package fields. Package fields take precedence over the project defaults. The red warning multiplier belongs to Studio and is excluded from this schema.

## Starting budgets

These are provisional project guidelines. Judge appearance, animation, materials and performance separately.

| category | Triangles | Texture pixels |
| --- | ---: | ---: |
| small props | 1,000–5,000 | 1,024 |
| furniture | 5,000–15,000 | 2,048 |
| camping equipment | 3,000–15,000 | 2,048 |
| vehicles | 20,000–60,000 | 2,048 |
| trees | 5,000–20,000 | 2,048 |
| buildings | 15,000–60,000 | 2,048 |
| characters | 15,000–40,000 | 2,048 |
| animals | 8,000–25,000 | 2,048 |

The example deliberately narrows the deckchair target to 8,000–12,000. Simon’s original package keeps its existing files and the furniture default applies where no override has been supplied.
