# Dave Last Human | Stage 2.5.4 — Nigel’s neck and leg weights

Run this stage locally in Windows with Blender Python. Produce a tested working copy and visual comparisons. Stop before production animation.

## Protect the baseline

- Read applicable project instructions. Start from C:\Users\info\Downloads\Dave Last Human\Nigel_Rig_Test_001\Nigel_V2_Rigged.blend and inspect the accompanying scripts, logs and pose settings. Leave all prior files unchanged. Verify the input hash before and after.
- Create a fresh sibling folder Nigel_Rig_Test_002, incrementing if occupied. Save the copy as Nigel_V2_Refined.blend. Keep scripts, logs and renders there. Run Blender in a separate background process. Preserve texture paths and packed data. Leave Godot untouched.
- Confirm Nigel_Mesh, Nigel_Rig, the 12-bone hierarchy, 550 mm height, ground contact and neutral pose. Preserve rest geometry, topology, UVs, materials, bone transforms and modifiers. Record the existing 28 non-manifold edges and two isolated triangles. Flag any visible effects. Skip automatic cleanup.

## Establish a fair comparison

Reproduce the previous six poses using the original scripts or logged transforms. If exact settings are unavailable, document reconstructed poses and compare both rigs using those identical transforms. Test the curious tilt, 38° combined drinking lean, and both leg lifts independently. Also check intermediate poses at 25%, 50% and 75% of each movement. Keep wing tests within the previous 4° up and 2° out.

Define fixed collar and left/right leg junction vertex regions from the baseline. Log how regions are selected. For each, measure posed edge lengths against rest on the same edges. Report worst compression, worst stretch and 95th percentile absolute percentage change, excluding and counting near-zero-length edges. Highlight outliers on close-ups. Check whether large percentages represent visible pinching or tiny edges.

## Refine only where useful

1. Prioritise the leg-to-belly transitions. Smooth the influence of each leg into the body locally. Preserve rigid feet, independent movement, belly volume and the planted foot. Keep the original lift amplitude.
2. Blend body, lower neck, upper neck and head influences across the collar. Preserve the white band, rigid eyes and closed bill, head tilt and drinking reach.
3. Leave folded wings and tail weights alone. Avoid global smoothing. Normalise deform weights, keep one to four influences per vertex and zero root influence. Prevent cross-side leg weighting.
4. Compare each candidate with the baseline, retaining only improvements that preserve movement and silhouette. Revert local changes where they introduce a worse result. Record tradeoffs honestly. Do not reduce pose angles to improve the numbers.

## Show the result

- Produce Nigel_FullBody.png with all six poses. Fit the camera to the union of posed bounds with at least 10% margin on every side. Keep bill, tail, both feet and ground visible. Use a front view for both lifts with the same framing and clear floor reference. Place labels outside the silhouette. Inspect the assembled sheet for cropping.
- Produce Nigel_Comparison.png with matching before/after close-ups of collar and both leg junctions, including the soles in additional magnified lift views. Include measured clearances. Use temporary render setups only.
- Measure minimum sole height for each foot, planted-foot drift, belly displacement and bill-tip travel. Compare to the previous 4.41 mm lift and 124 mm bill drop where poses match. Check for floor penetration, tearing, pinching and visible pops. Report whether water contact remains unverified.
- Save in neutral pose without test actions, cameras or lights. Reopen and verify weights, rest shape, materials, rig and source integrity. Return full output paths, before/after metrics, any limitations and a recommendation on readiness for a short waddle test. If a check fails, explain it clearly. No production clips, GLB export or gameplay edits.
