# Dave: Last Human · Studio artwork guide

These are general project references for artwork across Muddlecombe. Follow the current creative brief and preserve approved design decisions. Keep proposals and individual asset instructions separate from project standards.

## Visual direction

Maintain a warm, handcrafted miniature aesthetic, British humour and a cosy atmosphere. Use the established artwork to keep shapes, materials, colours, scale and detail consistent across Muddlecombe.

## Reference images

- Use a three-quarter concept view when it helps explain the form.
- For suitable 3D assets, supply separate front, back, left and right images. Each image should show one clear view of the same object.
- Match geometry, proportions, colours and details across views. Side views should show the actual depth of the object.
- Check the silhouettes together before handing the images to Simon for Tripo.

## Deliver a downloadable ZIP

Keep each asset in its own package. Include the following items.

- **Design/** for concept artwork and wider visual references.
- **Tripo/** for the individual modelling references, with filenames such as front.png, back.png, left.png and right.png.
- **CODEX.md** for asset-specific production instructions, references and checks.
- **ARTWORK_GUIDE.md** for the general project standards, independent of this asset.

## Production masters

Keep the original Tripo export and Blender masters in Source. Save optimised derivatives separately in Optimised and review captures in Screenshots. Preserve originals when making revisions. Uploading a model does not establish game integration or visual approval.

## Optional Tripo recommendations

For a suitable 3D asset, put an optional UTF-8 TRIPO.json at the root beside CODEX.md. Use schemaVersion 1, plain JSON and a maximum of 32 KiB. Include only known values. Keep the settings specific to the package. For example, a small item of furniture might use the following.

```json
{"schemaVersion":1,"category":"furniture","generationMethod":"multi-view","exportFormat":"GLB","retopology":"if_above_target","targetTriangles":{"minimum":5000,"maximum":15000},"topology":"triangle","textureResolution":2048,"pbr":true,"rigging":false,"animation":false,"suggestedFilename":"Chair_Tripo.glb","notes":["Check ground contact and preserve thin details."]}
```

Retain a separate high-resolution master. Check the exported geometry, appearance and textures before and after optimisation. An included GLB can be inspected directly. Simon explicitly chooses the preferred candidate for Codex, with visual approval as a separate decision.
