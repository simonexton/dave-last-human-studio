# Dave Last Human | Stage 2.5.6c — Tail wiggle and wing ruffle

Execute this Blender-only brief locally on Windows. Add two independent one-shot gestures and preview one in context after a drink. Stop for player review.

## Protect the eight-action source

Read applicable project guidance and the drink review and scripts. Start from:

    C:\Users\info\Downloads\Dave Last Human\Nigel_Drink_Test_001\Nigel_Drink_Test.blend

Run Blender Python in a separate background process. Work in a fresh sibling directory Nigel_Gestures_Test_001, incrementing if occupied. Save Nigel_Gestures_Test.blend there. Preserve all original files and verify the input hash. Record and compare curves or sampled transforms for waddle_test, waddle_walk, hurry, idle, curious_tilt, startled_lookup, judgement_stare and drink. Preserve the 12 bones, rest geometry, weights, scale, materials and textures. No Dave or Godot edits, model exports or new permanent props.

## Animate at 24 fps

Build each clip from the same quiet idle reference as the other reactions. Return to it smoothly. Root stationary, soles planted, head calm and bill closed. Keep gestures out of the idle and drink actions.

- **tail_wiggle** — About 0.7–1 second. A short, pleased side-to-side flick with a smaller return and a soft settle. Test small angles first. The black stripe on the tail should trace the gesture clearly from behind. Keep motion local so the belly and wings stay quiet. Avoid a continuous wag.
- **wing_ruffle** — About 1–1.5 seconds. A small lift of the folded wings, a brief pause, then a soft tuck. Try a one- or two-frame offset between sides if it feels natural. Begin within the earlier tested range of 4 degrees up and 2 degrees out. Inspect both sides separately. Reduce the motion if the fused wing surfaces pull the flank. No full flap, mesh cuts, new bones or weight edits.

Prioritise timing and silhouette over amplitude. If a gesture cannot read cleanly, report the limitation and keep the best safe test for review.

## Show the gestures in context

Render a silent normal-speed Nigel_Gestures_Review.mp4. Include each gesture in isolation at a clear rear three-quarter angle and a side angle. Then show idle → drink → short pause → tail_wiggle → idle in one continuous shot. Let the swallow finish before the flick. Show the wing ruffle separately at approximate 4.5 m gameplay distance with a detail inset. Keep feet, wing edges and tail visible. Inspect the encoded preview.

Reuse the previous temporary lower trough and its exact relative placement for the drinking shot. The water surface is 300 mm above the standing plane. Recover rim geometry and horizontal offsets from the previous scripts. Verify contact still occurs on local drink frames 27–37 and compare peak immersion against 3.64 mm. If the earlier proxy cannot be reproduced, label any substitute and disclose the limitation. Keep all preview sequencing and props outside the saved actions.

## Validate and stop

- Sample frames and half frames. Check floor contact, start/end agreement with the idle reference, local wing and tail deformation, and any pulling of the belly or back. Inspect the existing non-manifold wing regions for visible gaps. Compare with neutral and the previous wing test where available. Report remaining strain honestly.
- Reopen and verify all ten actions persist, the previous eight are unchanged, and only the mesh and rig remain. Set tail_wiggle active with its correct playback range. Return absolute paths to the blend, MP4 and Review.md, plus frame ranges, suggested transitions and any limitations.
- Record a future Godot design option in Review.md only. Preserve the main pump and Dave’s repair area. Test a low stone side basin fed by a spillway once the pump works. The current water surface is 490 mm and rim 597 mm. The tested lower waterline is 300 mm. Include the actual tested offsets and clearance for future placement. The combined pump, basin, markers and runtime contact have not been verified. Leave implementation for a separately approved integration stage.
