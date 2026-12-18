# Stage 2.10.3a — Environment lighting and rendering audit

**Assessment complete. No game files, materials, lighting, rendering settings or gameplay were modified.**

## 1. Overall diagnosis

The current daytime appearance is primarily a **lighting and environment balance issue**.

Several warm contributions accumulate across the scene, reducing colour separation and making different materials appear unusually similar.

The biggest contributors are:

- Excessively yellow directional sunlight.
- Strong, warm ambient illumination.
- Warm atmospheric fog.
- Limited contact shading.
- Disabled ambient occlusion.
- No anti-aliasing.

Night Mode benefits from cooler illumination and greater separation between illuminated surfaces and shadows.

The approved concept artwork demonstrates a much better balance between warm sunshine, cooler shadows, fresh vegetation and neutral stone.

## 2. Rendering configuration

I inspected both the project configuration and the running Godot renderer.

| Setting                  | Current configuration | Assessment                    |
| ------------------------ | --------------------- | ----------------------------- |
| Godot                    | 4.8 stable            | Excellent foundation          |
| Renderer                 | Forward+              | Appropriate                   |
| Graphics API             | Direct3D 12           | Appropriate                   |
| GPU                      | RTX 3080 Ti, 12 GB    | High-end development hardware |
| Display                  | 5120 × 2160, 120 Hz   | Ultrawide                     |
| Observed game resolution | 1152 × 648            | Relatively low                |
| 3D resolution scaling    | 100%                  | Native viewport               |
| MSAA                     | Disabled              | Improvement recommended       |
| FXAA                     | Disabled              | Optional                      |
| TAA                      | Disabled              | Evaluate later                |
| Anisotropic filtering    | 4×                    | Increase recommended          |
| VSync                    | Enabled               | Appropriate                   |
| Tonemapping              | Filmic                | Retain initially              |
| Exposure                 | 0.84                  | Review after lighting         |
| White point              | 4.0                   | Retain initially              |
| Colour adjustments       | Disabled              | Appropriate                   |
| Glow                     | Disabled              | Appropriate                   |
| Physical light units     | Disabled              | Retain initially              |

### Important finding — resolution

The measured gameplay window renders approximately 746,000 pixels. Your full ultrawide display contains over 11 million pixels.

This is a substantial difference when evaluating stone detail, grass, character clothing and distant edges.

I recommend evaluating visual quality at a minimum of 1920 × 1080 during future review.

## 3. Lighting

### Current gameplay profiles

| Setting                     | Daytime   | Night Mode |
| --------------------------- | --------- | ---------- |
| Directional colour          | `#FFD69E` | `#ADC7ED`  |
| Directional energy          | 1.45      | 0.34       |
| Angular diameter            | 1.3°      | 2.2°       |
| Ambient colour              | `#FFE6C7` | `#859CC7`  |
| Ambient energy              | 0.84      | 0.48       |
| Configured sky contribution | 55%       | 22%        |
| Fog density                 | 0.0028    | 0.009      |
| Fog colour                  | `#FFE8C2` | `#42577D`  |
| Exposure                    | 0.84      | 0.84       |

The sunlight originates from the southeast at approximately **31.5° elevation**. This produces appropriately long morning shadows and suits the intended countryside atmosphere.

I would preserve its direction initially.

### Why the daytime scene looks yellow

The directional light, ambient illumination, horizon and fog all contain a substantial warm tint.

Even objects facing away from the sun receive warm illumination.

This particularly affects:

- Limestone paving.
- Golden gravel.
- Cream cottage walls.
- Dave's skin and clothing.
- Grass and distant hills.
- Weathered timber.

### Significant configuration finding

The environment currently uses Godot's **Color ambient-light source**.

Although sky contribution values are configured, the selected ambient source prevents the procedural sky from providing the intended directional ambient illumination. Godot distinguishes fixed-colour ambient lighting from sky-derived ambient lighting. [Godot Environment documentation](https://docs.godotengine.org/en/stable/classes/class_environment.html)

This is an important opportunity to improve shadow colour and material separation.

### Environment reflections

- Background-derived reflections are enabled.
- Sky radiance resolution is 256.
- No reflection probes are present.
- Screen-space reflections are disabled.
- No baked lightmaps, VoxelGI or SDFGI are present.

The existing approach is reasonable for the development environment.

## 4. Shadows and ambient occlusion

| Setting                        | Current value     |
| ------------------------------ | ----------------- |
| Directional shadow resolution  | 4096              |
| Shadow precision               | 16-bit            |
| Maximum distance               | 65 m              |
| Cascades                       | Four              |
| Cascade splits                 | 10%, 20%, 50%     |
| Cascade blending               | Disabled          |
| Shadow fade begins             | 52 m              |
| Filtering                      | Soft Low          |
| Bias                           | 0.1               |
| Normal bias                    | 2.0               |
| Blur                           | 1.0               |
| Contact shadows                | Disabled globally |
| SSAO                           | Disabled          |
| Screen-space indirect lighting | Disabled          |
| Multi-bounce occlusion         | Enabled           |

### Why objects lack grounding

The existing directional shadow resolution is respectable. Increasing it further would not address the principal weaknesses.

The more significant findings are:

- Contact shadows are globally disabled.
- Ambient occlusion is disabled.
- Ambient illumination is relatively strong.
- The normal bias may contribute to detached-looking shadows at small contact points.
- Directional softness is comparatively high.

This combination can weaken the visible connection between surfaces, particularly beneath:

- Dave's boots.
- Nigel's feet.
- Bench legs.
- Bicycle tyres.
- Bollards and litter bins.
- Pump foundations.
- Cottage foundations.

Godot 4.8 exposes contact-shadow controls directly in this renderer. These should be evaluated before considering more expensive global illumination.

### Recommended initial ambient occlusion experiment

| Setting         | Proposed starting value |
| --------------- | ----------------------- |
| SSAO            | Enabled                 |
| Quality         | Medium                  |
| Radius          | 0.35 m                  |
| Intensity       | 0.8                     |
| Power           | 1.2                     |
| Detail          | 0.5                     |
| Half resolution | Enabled                 |

These are proposed tuning values, requiring gameplay evaluation.

The objective is gentle grounding around objects and material junctions without dark outlines or dirty-looking corners.

## 5. Sky and atmosphere

### Current procedural sky

| Setting              | Daytime   | Night Mode |
| -------------------- | --------- | ---------- |
| Zenith               | `#3B8FE0` | `#10182E`  |
| Horizon              | `#F0DEB5` | `#44536E`  |
| Sky curve            | 0.18      | 0.34       |
| Fog sky contribution | 12%       | 8%         |
| Volumetric fog       | Disabled  | Disabled   |

The environment uses a procedural sky without a cloud texture. Twenty simplified distant hill meshes provide the landscape silhouette.

The camera's far clipping distance is 4,000 metres, significantly beyond the current development landscape.

### Assessment

The blue zenith is broadly suitable, but the cream-yellow horizon and matching warm fog reinforce the overall colour cast.

The reference artwork has clearer atmospheric separation, cooler distant hills and a more natural progression between foreground and background.

I recommend a modest horizon and fog adjustment now, leaving detailed clouds, atmospheric scattering and landscape composition for a dedicated sky stage.

## 6. Material quality

### Existing ground materials

| Material        | Normal strength | Roughness | Texture repeat |
| --------------- | --------------- | --------- | -------------- |
| VillageGrass    | 0.43            | 0.92      | 2.15 m         |
| GoldenGravel    | 0.48            | 0.86      | 1.85 m         |
| SomersetCobbles | 0.66            | 0.83      | 1.65 m         |
| LimestoneFlags  | 0.45            | 0.88      | 2.58 m         |
| PumpPaving      | 0.62            | 0.86      | 1.86 m         |

All five surfaces retain their native 1254 × 1254 resolution.

**Verified configuration**

- Correct sRGB treatment for colour textures.
- Linear supporting maps.
- Mipmaps enabled.
- Anisotropic texture sampling.
- Lossless ground texture imports.
- Matte, non-metallic ground surfaces.

Across the model library, 57 textures use VRAM compression and three use lossless import. The three lossless model textures belong to the higher-fidelity memorial experiment.

### Inherited texture limitations

The supplied grass is naturally yellow-green, while gravel, limestone and pump paving contain strong golden tones.

Some photographic-style shading and darkening around joints are already present in the source artwork. The generated normal and roughness information also comes from colour luminance, so it remains an approximation of physical surface detail.

The existing ground shader additionally reduces grass saturation by 21% and gravel saturation by 16%.

These choices may contribute to the slightly muted appearance, particularly under warm illumination.

**Recommendation:** Correct lighting before recolouring or regenerating any textures. Otherwise, the project risks compensating for environmental lighting separately in every asset.

## 7. Performance baseline

### Measured development hardware

- NVIDIA GeForce RTX 3080 Ti.
- 12 GB dedicated graphics memory.
- Direct3D 12, feature level 12_0.
- Forward+ rendering.

### Fresh gameplay measurement

The saved session opened in Night Mode. I preserved that preference and measured 300 gameplay frames after startup and settling.

| Metric                             | Measured result |
| ---------------------------------- | --------------- |
| Resolution                         | 1152 × 648      |
| Median frame interval              | 8.43 ms         |
| Approximate frame rate             | 119 FPS         |
| Median GPU rendering time          | 2.66 ms         |
| 95th-percentile GPU time           | 3.10 ms         |
| Median viewport CPU rendering time | 0.46 ms         |
| Draw calls                         | 498             |
| Rendered primitives                | 253,198         |
| Reported texture memory            | 909 MiB         |
| Reported video memory              | 1,132 MiB       |

The preceding Stage 2.10.2 day/night tests at 1280 × 720 averaged approximately 2.55 ms GPU time across the tested views.

There is considerable headroom on this machine at these resolutions. Full-resolution ultrawide performance and lower-end hardware capability remain unverified.

The existing angular sunlight already incurs soft-shadow processing costs. Increasing shadow quality should therefore be measured incrementally. [Godot Light3D documentation](https://docs.godotengine.org/en/stable/classes/class_light3d.html)

## 8. Prioritised recommendations

### Priority 1 — Daytime lighting balance

**Highest anticipated visual benefit, minimal additional processing cost.**

| Setting          | Current   | Recommended starting value |
| ---------------- | --------- | -------------------------- |
| Sun colour       | `#FFD69E` | `#FFF1DC`                  |
| Sun energy       | 1.45      | 1.25–1.35                  |
| Ambient source   | Color     | Sky                        |
| Ambient colour   | `#FFE6C7` | `#CBDDF0`                  |
| Ambient energy   | 0.84      | 0.55–0.65                  |
| Sky contribution | 0.55      | 0.55–0.65                  |
| Horizon colour   | `#F0DEB5` | `#DCE7EB`                  |
| Fog colour       | `#FFE8C2` | `#D8E3E8`                  |
| Fog density      | 0.0028    | 0.0018–0.0022              |
| Exposure         | 0.84      | Retain initially           |

Expected benefits include fresher greens, clearer limestone, more natural skin tones, cooler shadows and stronger material differentiation.

Preserve Night Mode initially as a comparison baseline.

### Priority 2 — Grounding and shadows

- Enable short contact shadows.
- Introduce restrained SSAO.
- Test normal bias between 1.0 and 1.5.
- Increase shadow filtering to Soft Medium.
- Test sunlight angular diameter between 0.7° and 0.9°.
- Retain 4096 shadow resolution and four cascades.

Check carefully for shadow acne, screen-space artefacts and flickering around small objects.

### Priority 3 — Image clarity

- Introduce 2× MSAA initially.
- Increase anisotropic filtering to 8×.
- Evaluate 4× MSAA on higher-quality configurations.
- Retain native resolution scaling.
- Evaluate TAA separately for distant foliage stability.

### Priority 4 — Material refinement

Following lighting approval:

- Reassess grass saturation.
- Review gravel warmth.
- Check limestone highlights.
- Refine stone normal strength.
- Inspect metallic fixtures and painted timber.
- Evaluate the memorial's 4K textures under improved lighting.

## 9. Future graphics quality presets

These would provide a sensible starting point for later hardware testing.

| Setting               | Low     | Medium | High   |
| --------------------- | ------- | ------ | ------ |
| MSAA                  | Off     | 2×     | 4×     |
| Anisotropic filtering | 4×      | 8×     | 16×    |
| Shadow resolution     | 2048    | 4096   | 4096   |
| Shadow distance       | 35 m    | 50 m   | 65 m   |
| Shadow filtering      | Low     | Medium | High   |
| SSAO                  | Off     | Medium | High   |
| Contact shadows       | Off     | Short  | Medium |
| Resolution scale      | 85–100% | 100%   | 100%   |

The artistic lighting balance should remain consistent across quality levels.

These presets do not establish minimum hardware requirements.

## 10. Defer until later stages

I recommend postponing the following:

- Permanent landscape construction.
- Detailed procedural clouds.
- Dynamic weather.
- Full day/night cycle.
- Volumetric fog.
- Global illumination systems.
- Extensive reflection probes.
- Permanent colour grading.
- Large-scale vegetation rendering.
- Additional high-resolution asset conversions.

## Recommended next stage

**Stage 2.10.3b — Daytime lighting and rendering refinement**

Begin with the daylight balance, followed by contact shadows, restrained ambient occlusion and anti-aliasing. Measure each improvement independently against the current baseline.

The existing materials and renderer provide a sound foundation for the approved handcrafted Somerset aesthetic. Lighting balance and object grounding are the most promising immediate improvements.

**Audit complete.** No project files, preferences, assets or documentation were changed. No review media was produced.