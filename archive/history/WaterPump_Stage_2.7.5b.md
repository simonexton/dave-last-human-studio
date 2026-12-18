# Stage 2.7.5b — Main trough, Nigel’s trough and overflow

Execute this combined Blender preparation task locally on Windows. It supersedes the earlier main-trough-only brief. Prepare both reusable assets and fit them to the Stage 2.7.5a pump in one editable assembly. Stop before Godot integration.

## 1. Workspace and inputs

Use the migrated Dave Last Human.code-workspace rooted at:

    C:\Users\info\Documents\Game Development\Dave Last Human

Resolve all paths below from that root. Read applicable AGENTS.md, Game/PROGRESS.md, Art/START_HERE.md, Art/Docs/Workflow.md, the pump and Nigel indexes and Stage 2.7.5a results. Follow the established lean workflow.

| Asset | FBX | Texture directory |
| --- | --- | --- |
| Main trough | Art/Environment/Main_Trough/Source/main_trough.fbx | Art/Environment/Main_Trough/Materials/ |
| Nigel’s trough | Art/Environment/Nigel_Trough/Source/nigel_trough.fbx | Art/Environment/Nigel_Trough/Materials/ |

Locate the prepared pump through its index. Expected candidate is Art/Environment/WaterPump/Blender/WaterPump_2.7.5a.blend. If the previous main-only brief already ran, inspect and reuse the verified candidate instead of duplicating work. If the pump is still being prepared, complete both standalone troughs and report only the assembly work as pending. Never substitute a placeholder or overwrite another job.

Inspect the live Godot pump scene and encounter scripts read-only for the actual orientation, marker transforms, clearances and fill levels. Preserve all source FBXs, texture files, previous Blender projects, character rigs and live game files. Use Blender Python in a separate background process. Reuse maintained scripts where practical.

## 2. Prepare both reusable troughs

- Inspect each FBX independently. Check units, transforms, orientation, mesh and triangle counts, UVs, normals, material slots and the real interior cavity. Check for a false floor across the opening, holes, floating pieces and inverted faces. Repair only demonstrated defects in working copies.
- Resolve each asset’s textures from its own Materials directory and the FBX. Tripo exports can reuse identical filenames. Prevent cross-linking between the two sets when assembling. Verify actual map content and channel packing before wiring. Use sRGB for base colour and non-colour data for normal, roughness, metallic and other data maps. Preserve the original stone finish, lichen, softened edges and Nigel’s carved duck if present. Report missing maps or missing carving.
- Set a stable base-centred origin and sensible orientation. Keep each asset independently reusable with applied scale, portable texture links or packed dependencies. Preserve proportions where possible. Measure interior depth, rim thickness and opening width after scaling.
- Save separate editable candidates under each asset’s Blender folder. Keep standalone assets intact when making assembly-specific cuts.

## 3. Fit the assembly to the existing interaction

Use metres. Measure heights above the relevant local standing surface. Check these reference values against the live scene before changing geometry.

| Measurement | Target |
| --- | ---: |
| Main rim | 0.597 m |
| Main filled water surface | 0.490 m |
| Nigel’s filled water surface | 0.300 m above his feet |
| Nigel’s provisional outer size, width × depth × height | 0.450 × 0.300 × 0.320 m |
| Nigel’s standing height | 0.550 m |
| Dave’s standing height | 1.750 m |

Prioritise Nigel’s verified drinking reach and safe rim clearance over provisional outer dimensions. Report any conflict with the live scene. Keep the current standing and interaction markers as alignment references.

- Use a copy or portable reference of the prepared pump. Preserve the lever pivot, grip, bolt, outlet and their independent transforms. Position the main basin under the outlet so the projected stream clears the lip and lands inside the cavity.
- Place the small trough on the right as viewed from the normal pump approach. Keep the carving visible, the approach clear and the drinking edge accessible. Check the operating lever’s arc, spanner access, Dave’s standing area and the repair camera’s sightline.
- Build a separate editable, gently sloping stone overflow channel with a hollow U-shaped bed and short projecting lip. Match the stone materials. Connect through the main trough’s right wall. Its rim sits 107 mm above the main waterline, so a channel laid across the rim would remain dry. Make a non-destructive outlet on the assembly copy with its inlet bed just below the 0.490 m waterline. Verify a continuous open path through the wall. Slope towards the smaller basin and terminate above its rim, inside its opening and away from Nigel’s bill. Avoid uphill sections, floating joins and intersecting faces.
- On level ground the two water surfaces differ by 190 mm. Allow for any difference in local ground heights. Add clearly named, non-rendering reference markers for both waterlines, channel inlet and outlet, and Nigel’s drinking position. Keep water, dirt, webs and effects out of the production meshes.

## 4. Verify before handoff

- Test both water planes temporarily. Confirm containment except at the intended overflow, stream alignment, unobstructed discharge and clearance under the pump spout.
- Use a temporary copy of Nigel’s indexed rig and drink action if available. Align it to the existing marker. Sample approach, contact and withdrawal, especially local frames 27–37 at 24 fps. Compare against the previous 3.635 mm peak immersion. Check the bill against the actual water footprint and stone rim, including the channel. Keep feet grounded. Adjust trough placement or edge geometry on the candidate only. Do not change Nigel’s animation. Report estimates separately from measured results.
- Keep temporary characters, water planes and test equipment out of saved deliverables. Reopen candidates in a clean Blender process. Verify scale, textures, references, components and marker transforms. Check that no original source or Godot files changed.

## 5. Deliverables

Use these candidate paths or the next available revision if occupied:

    Art/Environment/Main_Trough/Blender/Main_Trough_2.7.5b.blend
    Art/Environment/Nigel_Trough/Blender/Nigel_Trough_2.7.5b.blend
    Art/Environment/WaterPump/Blender/WaterPump_Assembly_2.7.5b.blend

Update the relevant Art indexes with candidate status, source paths, coordinates and any unresolved issues. Follow the lean workflow. No videos, renders, screenshots, HTML, extra review reports or test scenes. No GLB export, Godot changes or gameplay edits.

Return a concise chat summary with clickable paths, final dimensions and triangle counts for both troughs, texture status, measured water and rim clearances, overflow alignment, lever and bolt access, and any limitations. Identify which assembly to open in Blender. Stop for Simon’s approval before Stage 2.7.5c.
