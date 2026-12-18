# Dave Last Human | Stage 2.5.5a — Nigel’s first waddle

Run a short animation test locally using the existing Windows Blender Python workflow. The aim is to judge personality and foot contact in motion before making production clips.

## Working copy

Read applicable project guidance, Stage 2.5.4 Review.md and the previous measurement scripts. Start from:

    C:\Users\info\Downloads\Dave Last Human\Nigel_Rig_Test_002\Nigel_V2_Refined.blend

Create a new sibling folder Nigel_Waddle_Test_001, incrementing if occupied. Keep scripts, renders, report and Nigel_Waddle_Test.blend there. Work in a separate background process. Preserve all previous files and verify the source hash afterwards. Keep the refined mesh, weights, 12 bones, rest pose, textures, scale and hierarchy intact. No Godot changes or GLB export.

## One two-step loop

- Make one reusable in-place Blender action named waddle_test. Start at 24 fps with left contact on frame 1, right contact on 13 and matching left contact on 25. Play frames 1–24 so the repeated boundary pose appears only once. Adjust timing if needed and document the final cycle.
- Nigel is a little duck walking as if he owns the village green. Give him short deliberate steps. Shift his chest over the supporting foot before the other foot swings. Add a small body roll and a soft rise and settle. Let his head stay comparatively level with a tiny delayed bob. Keep his wings tucked and his bill closed. Judge the result at normal speed.
- Keep the ground root and object transforms stationary in the action. Use pose bones for the weight shift. Respect the measured forward direction of -Y. Use the tested leg poses as starting points. The 4.41 mm single-pose clearance is a reference only. Check clearance throughout the swing. Avoid forcing high lifts or stretching legs to make longer steps.
- Simulate constant forward travel in a temporary preview using a separate parent transform or equivalent. Match the travel speed to the backward motion of each planted foot. Keep this travel outside the saved action. Use a stationary marked floor and fixed side camera to reveal sliding. Include a brief period of double support and avoid airborne frames.

## Verify and refine

1. Evaluate the deformed mesh across at least three cycles, including the loop seam, at frames and half frames. Identify left and right sole regions from the previous scripts. Define stance and swing intervals explicitly. Measure floor penetration, peak swing clearance, lateral and forward planted-foot drift in the travelling preview, and any gaps during expected support. Track fixed contact points during flat stance. Distinguish toe roll from sliding.
2. Aim for less than 2 mm drift per flat stance and less than 0.5 mm penetration as provisional review targets. Report actual values and any misses. Do not count expected backwards foot motion in the in-place action as sliding.
3. Compare collar and leg-junction deformation with Stage 2.5.4 using the same edge regions where possible. Check for belly tugging, snapping ankles, toe scuffing, head jitter and abrupt changes in speed across the seam. Correct issues through timing, step length and posing. If the rig limits the result, document the specific frame and limitation. Leave the approved weights unchanged.
4. Save and reopen the test file with the action active and playback range set. Verify the loop, stationary root, preserved rig and materials. Exclude temporary preview equipment from the saved file.

## Return for review

- Render a silent normal-speed preview with at least three complete cycles from each of two angles. Show a stationary side view of Nigel travelling across a marked floor and a front three-quarter tracking view showing the weight shift. Keep the entire duck, both feet and contact shadows in frame. Use MP4 if available, otherwise an animated GIF or numbered PNG sequence. Inspect the actual output.
- Include a contact sheet of left contact, transfer, passing pose, right contact and opposite transfer and passing pose. Mark frame numbers.
- Return absolute file paths, playback instructions, measured results, cycle duration, distance per two-step cycle and matching speed in m/s for future Godot integration. Identify anything unverified.
- Stop for player review. No idle, hurry, drinking or other production actions yet.
