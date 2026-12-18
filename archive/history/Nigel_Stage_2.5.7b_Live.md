# Stage 2.5.7b — Live Nigel integration

Execute this stage in the migrated Windows workspace. This brief supersedes the previous 2.5.7b brief, including its old paths and video requirements. Implement, run and verify the changes. Simon will review in Godot.

## Workspace and baseline

- Root folder is C:\Users\info\Documents\Game Development\Dave Last Human
- VS Code workspace is Dave Last Human.code-workspace. Resolve Game/ and Art/ as siblings under that root. Confirm Game/project.godot before editing. Leave the pre-migration copies alone.
- Read applicable AGENTS.md, Game/PROGRESS.md, the current project bible and relevant character guidance, Art/START_HERE.md, Art/Docs/Workflow.md and Art/Characters/Nigel/INDEX.md. Locate the 2.5.7a review via the index. Preserve unrelated changes. Do not initiate Git setup, commits or pushes.
- Reuse res://scenes/characters/nigel/nigel_v2.tscn and res://assets/models/characters/nigel/nigel_v2.glb. Preserve the ten verified clips, the 550 mm standing height and res://tests/nigel/nigel_review.tscn. No Blender edits, new exports or retopology.
- Trace how the existing menu and gameplay create Nigel, including procedural visuals, animation, movement, triggers, markers, signals, dialogue, pump state and resets. Establish a baseline before editing. Keep the existing gameplay controller in charge.

## 1. Bring Nigel into the menu and village

Replace the placeholder visuals wherever the existing Nigel appears. Ensure a single visible duck per scene. Preserve existing scene contracts, collision, interaction areas, encounter order, inventory, controls, camera, repair timing and progression. Remove any double animation caused by old procedural bobbing or movement on the new visual. Keep the placeholder recoverable through version history or its existing source.

Use an independent menu instance with idle and the existing menu behaviour. Respect reduced motion. Check scale, facing, planted feet, shadows and framing beside Dave at standard and ultrawide aspect ratios. Keep menu controls unobstructed. Menu timers must never advance gameplay.

## 2. Connect animation to existing events

Use the imported clip names verified in the review scene. Reuse existing playback logic where suitable. Loop idle, waddle_test (slow strut), waddle_walk and hurry. Use curious_tilt, startled_lookup, judgement_stare, drink, tail_wiggle and wing_ruffle as one-shots only when appropriate. Leave unused reactions available for later. Do not invent new triggers to demonstrate every clip.

Keep root motion stationary. Measure actual controller travel and compare it with 0.064, 0.120 and 0.160 m/s respectively. Check the reported hurry slip during steady travel, launch and braking against fixed ground marks. Correct small speed or blend discrepancies locally. If an existing route travels much faster, preserve encounter timing and report the mismatch. Avoid frantic playback, duplicate travel or lengthy new waits.

Change animation on state transitions. Make one-shot completion safe on interruption, pause, scene exit and restart. Prevent duplicate callbacks, repeating dialogue or stuck movement. Preserve gameplay completion even if a cosmetic animation is interrupted.

## 3. Restore the pump and reward the player

Keep the current 597 mm main rim, repair targets, controls and camera access. Add a small removable stone side basin visually fed by a short overflow channel. Match the village palette. Recover the tested low basin geometry and offsets from the F6 scene. Its filled surface sits 300 mm above Nigel’s standing plane. Tie water visibility to the existing water-supplied state, including any separate pump operation after repair. Keep the basin dry until that event.

Use the existing encounter anchor as a reference and a local drinking target if needed. Preserve shared markers. Confirm a clear approach, correct bill orientation, grounded feet and solid rim clearance. Do not scale or teleport Nigel to force contact. If placement conflicts with the repair, keep the repair playable and report the issue.

At the existing drinking beat, let Nigel settle, play drink once, hold briefly after swallowing, play tail_wiggle once and return to idle or the next existing state. Keep the pause visible. Avoid extending input locks. Compare contact with the test scene’s local frames 27–37 and 3.635 mm peak immersion. Convert using the source clip’s frame origin and timing. Distinguish measured skinned contact from an approximate visual check.

## 4. Verify in Godot

- Run existing relevant tests and the F6 Nigel review. Check all ten clips remain accessible. Compare warnings with the baseline.
- F5 from the menu. Check Play, fresh session, inspection, tool switching, exiting and resuming repairs, pump operation, water appearing, Nigel’s approach and drink, repeated interaction and progression. Check camera and player clearance on each accessible side of the new basin.
- Pause mid-reaction, resume, then return to menu during the encounter and play again. Verify one Nigel, one set of signals, correct water state and no stale callbacks. Check reduced motion and the original menu layout.
- Fix regressions within scope. If only headless checks are possible, state exactly what remains for Simon to test visually.

## Lean handoff

Use existing tests and the live game. Do not generate videos, image sequences, screenshots, HTML players or separate review reports. Keep any necessary diagnostics in job-owned scratch space and clean up only this run’s temporary files after successful verification.

Update existing progress and asset indexes concisely. Distinguish integrated pending player approval from approved. Preserve migration records. Report changed paths, checks passed, unresolved issues, a short F5 player walkthrough including exact encounter prerequisites, F6 fallback and scoped rollback steps in chat.

Stop after 2.5.7b. Leave companion following, long-distance reunions, new dialogue, Dave movement changes and Stage 2.6 for later.
