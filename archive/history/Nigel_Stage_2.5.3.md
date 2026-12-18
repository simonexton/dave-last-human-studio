# Dave Last Human | Stage 2.5.3 — Nigel’s first Blender rig

Execute this brief locally on Windows. Write and run Blender Python, inspect the results, and refine the rig where needed. Finish with a reviewable Blender file and pose previews.

## 1. Protect the original

- Read applicable AGENTS.md instructions. Input is C:\Users\info\Downloads\Dave Last Human\Nigel_V2_Rig.blend. If missing, check that folder for a uniquely named rig copy. Ask if ambiguous. Never substitute the master.
- Locate blender.exe via PATH or installed Blender directories. Record the version. Run a separate background process with auto-execution disabled and a Python error exit code. Quote all paths. Leave existing Blender sessions alone.
- Create a fresh numbered Nigel_Rig_Test_001 folder beside the source, incrementing for subsequent runs. Keep scripts, logs and outputs there. Open the saved source read-only in practice by immediately saving as Nigel_V2_Rigged.blend in the new folder with relative paths remapped. Verify source hash unchanged. Never overwrite a prior run or edit Godot files.

## 2. Inspect before binding

- Find Nigel_Mesh. Record world bounds, scene units, transforms, geometry counts, connected components, non-manifold regions, UVs, materials, texture availability and existing rig data. Preserve the mesh, UVs, materials and textures. Do not remesh, weld, split or decimate. Avoid stacking rigs if one already exists.
- Expected physical size is approximately 0.333 m wide, 0.462 m long and 0.550 m tall. If scale is 0.550 and height is already 0.550 m, apply rotation and scale on the working copy only. Never multiply that height by 0.55 again. Verify physical dimensions are unchanged. If height differs substantially, report the discrepancy before resizing.
- Determine the symmetry plane, bill direction, floor and joint positions from the actual geometry. Check the foot soles relative to ground. Preserve the existing rest silhouette.

## 3. Build a poseable duck

Create Nigel_Rig with bones visible through the mesh. Use a non-deforming root on the ground between the feet. Parent body to root, then build a lower neck, upper neck and head chain. Add paired leg and foot chains, paired folded wings and a tail under the body. Use Blender .L and .R naming from Nigel’s perspective. Place pivots at anatomical joints. Keep eyes and closed bill rigid with the head.

Bind with an Armature modifier and normalised vertex groups. Use measured regions and smooth transitions. Keep each foot with its own leg, the belly stable and the white collar smooth. Limit wings to small movements because they appear fused to the torso. Avoid weights crossing from wing to belly or between legs. Limit to four meaningful deform influences per vertex and renormalise. Check for unweighted vertices.

## 4. Test and deliver

- Compare rest geometry against the pre-bind world coordinates. Check dimensions, materials and texture links after reopening the saved output.
- Test a curious head tilt, a forward drinking lean, each foot lifted separately, and a slight wing lift. Render labelled or clearly named stills of rest and poses using temporary cameras and lighting. Inspect for collar pinching, bill distortion, belly stretching, opposite foot movement and wing tearing. Correct obvious issues and rerun. If rendering fails, report which checks remain visual.
- Save the final rig in neutral pose without test keyframes, cameras or lights. Reopen and confirm the rig works. Leave the armature selected for easy inspection.
- Provide absolute output paths, a brief validation report, remaining weight-paint issues and simple instructions for testing in Pose Mode. Distinguish rendered checks from measured checks. Stop for player review before production animations, GLB export or Godot integration.
