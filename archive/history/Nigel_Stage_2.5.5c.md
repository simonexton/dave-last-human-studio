# Dave Last Human | Stage 2.5.5c — Nigel at rest

Execute this Blender-only brief locally on Windows. Create one new reusable action named idle. Nigel has stopped beside Dave and is quietly waiting for him to get on with it.

## Start from the three-action file

Read applicable project instructions and the previous review and automation scripts. Open the saved file in a separate background process.

    C:\Users\info\Downloads\Dave Last Human\Nigel_Hurry_Test_001\Nigel_Hurry_Test.blend

Create a new sibling directory Nigel_Idle_Test_001, incrementing if occupied. Save the working copy as Nigel_Idle_Test.blend there. Preserve all prior files including the preview scripts for the one-off look-up. Check the input hash before and after. Keep the rig, rest pose, mesh, weights, scale, textures and all three existing actions unchanged. Record baseline action curve hashes or equivalent evaluated pose checks.

## Animate quiet breathing

- Start with 96 unique frames at 24 fps. Match frame 97 to frame 1 and play 1–96. Fit two soft breaths into the loop with slightly different timing. Let the exhale last a little longer than the inhale, then leave a moment of stillness. Tune by watching several repetitions.
- Use the existing body and neck bones for a slight chest rise and settle. Keep the head poised and bill level with gentle delayed follow-through. Preserve the round silhouette, still eyes, closed bill and tucked wings. Avoid whole-object scaling, obvious bobbing or a rhythmic head nod. Keep both soles planted and the ground root stationary.
- Save the expressive look-up, judgement stare, curious tilt and deliberate tail flick for later one-shot actions. Do not bake any of these into idle.
- Choose a comfortable bilateral stance. Inspect the actual foot positions at locomotion contacts. If the staggered stop cannot blend cleanly into this stance, demonstrate a small settling step in the temporary preview. Document which foot moves. Do not conceal sliding with a cut or change the saved walks.

## Show how Nigel comes to rest

Render a silent normal-speed MP4 named Nigel_Idle_Review.mp4. First show three continuous idle cycles in a fixed front three-quarter full-body shot with a ground reference. Then show a continuous walk → stop → idle → hurry → settle → idle sequence from the previous rear three-quarter gameplay distance of 4.5 m with a synchronised detail inset. Hold the first idle for a full cycle. Keep the feet in frame. Use the real saved actions and temporary transitions. Match temporary forward travel to foot motion. Leave the existing look-up out of this test to isolate the transitions.

## Verify and hand back

- Sample the evaluated mesh at frames and half frames. Check both soles for drift, penetration and floating. Report peak chest and head excursion, loop pose and velocity continuity, and any collar or leg pinching. Check the transitions separately in travelling space, including which foot is planted. Diagnose any remaining slide or pop.
- Watch the encoded preview over repeated loops. If breathing disappears at gameplay distance, check the inset before increasing movement. Calm stillness is fine at distance. Refine anything that looks like bouncing, pumping or a recurring gesture.
- Reopen the saved copy. Confirm four retained actions (waddle_test, waddle_walk, hurry, idle), the original three unchanged, idle active with its correct playback range, and no temporary preview tracks, objects or travel. Check materials and rig integrity.
- Return the paths to the blend, video and Review.md. Include timings, measured results, transition limits and what still requires Godot testing. Stop for review. No Dave changes, Godot edits, exports or additional saved actions.
