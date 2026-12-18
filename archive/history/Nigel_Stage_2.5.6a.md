# Dave Last Human | Stage 2.5.6a — Nigel reacts

Run this Blender-only brief locally. Create three independent, non-looping reactions for Nigel. The player should be able to tell them apart from the way he moves, even without labels or sound.

## Start from the saved idle rig

Read applicable project instructions, the idle review and the earlier hurry preview scripts. Use Blender Python in a separate background process. Start from:

    C:\Users\info\Downloads\Dave Last Human\Nigel_Idle_Test_001\Nigel_Idle_Test.blend

Create a fresh sibling directory Nigel_Reactions_Test_001, incrementing if occupied. Work on Nigel_Reactions_Test.blend there. Preserve all earlier files. Verify the source hash and record the existing action curves or sampled poses for comparison. Preserve waddle_test, waddle_walk, hurry and idle, the 12-bone rig, mesh, weights, dimensions, textures and materials. Keep the ground root stationary. Leave Dave and Godot untouched.

## Direct the performances

Work at 24 fps. Treat timings as starting points. Use a shared relaxed pose drawn from a quiet point in idle. Each action begins and ends there, with a gentle return and no repeated gesture. Keep the bill closed, eyes rigid, feet grounded and wings tucked. Keep restrained breathing through longer holds.

1. **curious_tilt** — About 2 seconds. Nigel spots something beside him. Let his gaze settle, tip his head about 10 degrees to one side, hold for a beat, then ease upright. Let the head lead. Preserve the inquisitive silhouette of the earlier curious pose.
2. **startled_lookup** — About 1 second. Recover the single upward glance from the previous Where’s Dave? preview near five seconds in Nigel_Hurry_Review.mp4. Use its source motion if available. Plant, lift the bill briskly, hold just long enough to register, then recover. Keep the feet still. Document a suitable frame for blending into hurry. Preserve the original hurry loop.
3. **judgement_stare** — About 3.5 seconds. Imagine Dave has tried to repair the pump with a biscuit. Wait a beat, slowly turn the head towards an off-camera Dave, then hold the look for roughly 1.5 seconds before turning away. Keep the head level and the body remarkably still. The pause carries the joke. Avoid a nod, repeated twitch or an extreme neck twist. Place the camera so the eye and bill direction read clearly.

Use existing neck and head controls. Share turns across the neck where necessary. Check close-ups for collar pinching and preserve the face silhouette. No new bones or mesh edits.

## Preview and test

- Render a silent normal-speed Nigel_Reactions_Review.mp4. First show all three full-body performances in a fixed front three-quarter view, separated by short neutral beats. Leave this first pass unlabelled. Then show a labelled pass from approximately 4.5 m at rear three-quarter gameplay distance with a synchronised detail inset. Use clear framing and neutral lighting.
- Add a short preview-only idle → startled_lookup → hurry sequence. Use the established planted takeoff and matched temporary travel. Test blends from two different phases of idle. Do not bake transitions or camera movement into the saved actions.
- Inspect decoded frames around holds, starts, returns and transitions. Compare actual sampled start and end poses to the shared idle reference. Check planted sole drift, ground penetration, collar compression and stretch, facial rigidity and any sudden change in pose. Measure reactions separately from the travelling preview. Refine visible issues and disclose remaining limits.
- Reopen the saved file. Verify all seven actions persist, the original four are unchanged and only the rig and mesh remain. Set judgement_stare active with its correct preview range. Report paths, frame ranges, suggested blend points, the order of the unlabelled pass and any checks still needed in Godot.
- Stop for player review before drinking, wing or tail reactions, export or gameplay integration.
