# Dave Last Human | Stage 2.5.5b — Nigel’s everyday waddle

Use the existing Windows Blender Python workflow to make and review a short A/B animation test. Run the scripts and produce playable previews.

## Preserve the original

Read relevant project guidance, the previous Review.md and the measurement scripts. Start from:

    C:\Users\info\Downloads\Dave Last Human\Nigel_Waddle_Test_001\Nigel_Waddle_Test.blend

Create a new sibling folder Nigel_Waddle_Test_002, incrementing if occupied. Keep outputs there. Save as Nigel_Waddle_Comparison.blend. Preserve the source, existing waddle_test action, refined weights, rig, rest mesh, scale and materials. Keep both actions saved after reopening. No Godot changes, GLB export or production hurry clip.

## Compare two walks

A is the unchanged slow strut at 24 fps, 24 unique frames per two steps and 64 mm per cycle. Preserve it for little approaches and inspecting things.

B is a new in-place action called waddle_walk. Give Nigel a destination. Keep the raised bill and relatively steady head. Move the chest over the supporting leg as he lifts the other foot, let that foot swing clearly forward, then settle the weight onto it. Use a subtle alternating roll and keep the wings tucked. Avoid high knee lifts and excessive bounce.

Start B at 16 unique frames per two steps at 24 fps, with a duplicate endpoint excluded from playback. First test the existing travel distance at the new cadence. Then try 80–96 mm per cycle in small increments if the leg joins hold up. These are exploratory values, not required targets. Refine the poses and timing. Keep the strongest natural version and report any rig limit. Do not stretch the legs or simply speed up the original action to force a match to Dave.

## Verify movement

- Use a stationary root for both actions. Simulate travel along -Y only in the preview. Derive speed from the plant motion and cycle duration. Lock the supporting foot against the marked floor in travelling space.
- Evaluate at frames and half frames over at least three cycles. Check both planted feet for sliding, floor penetration, clearance through swing, airborne intervals, the loop seam and leg-junction deformation. Use the previous measurement regions and compare against A at corresponding phases. Inspect for belly tugging, collar distortion, leg pinching and head jitter. Report regressions and refine B where necessary.
- If the Godot project is available, read existing movement code for Nigel and Dave without editing anything. Distinguish short scripted approaches from sustained following. Report actual speeds or say unknown. Calculate how far B covers in three seconds and whether a separate catch-up behaviour needs testing.

## Show the difference

Render a silent A/B MP4 at normal speed, 24 fps. Start both at the same mark in separate stacked panels with identical scale, fixed side cameras and a marked floor. Show four seconds simultaneously without recentering. Then show four seconds from a rear three-quarter tracking angle at approximate gameplay distance so the viewer can judge small-screen readability. Keep the entire duck and floor in frame. Label each panel with the action and measured speed. Check the encoded result.

Save the blend with B active and the correct loop range. Reopen to verify both actions. Return absolute file paths, a small measurements table and a recommendation. Stop for player review before creating further animations.
