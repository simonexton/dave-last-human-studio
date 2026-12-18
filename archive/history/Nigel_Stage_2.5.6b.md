# Dave Last Human | Stage 2.5.6b — Nigel takes a drink

Execute this Blender animation brief locally on Windows. Create one reusable, non-looping action named drink. Show whether Nigel can reach the repaired pump’s water from his existing spot.

## Protect the seven-action file

Read applicable project guidance and the earlier pose and reaction reports. Use Blender Python in a separate background process. Start from:

    C:\Users\info\Downloads\Dave Last Human\Nigel_Reactions_Test_001\Nigel_Reactions_Test.blend

Save a working copy as Nigel_Drink_Test.blend in a new sibling folder Nigel_Drink_Test_001, incrementing if occupied. Keep outputs there. Verify source integrity. Preserve idle, waddle_test, waddle_walk, hurry, curious_tilt, startled_lookup and judgement_stare. Record baseline curve hashes or equivalent samples. Keep the 550 mm height, 12-bone rig, geometry, weights, textures and materials unchanged.

## Establish the target first

- If the Godot project is accessible, inspect the current pump scene and scripts read-only. Identify the filled water surface, near and far inner edges, rim height and thickness, standing surface, and Nigel’s drinking marker and facing. Resolve transforms relative to the feet and bill direction. Check whether the marker refers to the old model’s centre or a ground anchor. Record sources, units and assumptions. Never move the markers or edit Godot files.
- Reproduce this geometry with temporary Blender proxies. Use the existing rig’s measured soles and forward direction (-Y). Measure the lowest front bill tip through the pose. The prior 38-degree lean lowered the tip by about 124 mm. That is a displacement, not a water level.
- If dimensions cannot be verified, use an explicitly labelled provisional basin at a comfortable reach. Give the required water height and horizontal offset relative to the ground root for later alignment. If the actual target is out of reach, show the mismatch and quantify the smallest practical placement adjustment. Keep any alternative staging separate from the measured baseline. Never claim a proxy proves in-game contact.

## Animate one sip

Start and end at the same quiet idle reference used for the reactions. At 24 fps, try roughly three seconds. Nigel glances down, inclines his body a little, bends through both neck bones, touches the water briefly with the tip of his closed bill, then lifts his bill slightly to swallow and settles. Allow a quiet beat after the swallow. Avoid a large startled head toss. Keep the eyes rigid, wings tucked, both feet planted and root stationary. Do not force extra reach by stretching the neck, opening the bill, scaling Nigel or sliding his feet.

Use the approved lean as a starting point. Aim for a few millimetres of tip immersion for a readable contact interval. Keep the eyes and nostrils clear, and the chest, neck and bill clear of the solid rim. Determine the actual first-contact, deepest and last-contact frames. If contact is achieved, suggest when a future Godot ripple could start. Keep water, effects and sound out of the action.

## Test and deliver

- Sample frames and half frames. Measure signed tip-to-water distance inside the basin footprint, rim clearance on approach and withdrawal, sole drift and penetration, collar compression and stretch, and entry and exit pose continuity. Report any collision, missed contact or deformation honestly. Compare to the earlier drinking pose. Adjust the performance within the rig’s comfortable range.
- Render Nigel_Drink_Review.mp4 at normal speed, silent. Show an unobstructed side view of the entire action with waterline and rim visible, a close-up at contact, then idle → drink → idle from a gameplay-like three-quarter view. Show feet and bill together in the wide shots. Label measured and provisional setups clearly. Inspect the encoded preview. Include a still at deepest reach.
- Reopen the saved file. Verify all eight actions persist, prior seven are unchanged, drink is active with correct range and no preview geometry, lights, cameras or extra animation tracks remain. Return absolute paths, contact frames and timings, measurements and remaining Godot checks in Review.md.
- Stop for player review. No additional actions, Dave changes, Godot edits or model exports.
