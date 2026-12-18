# Dave Last Human | Stage 2.5.7b — Nigel in the village and main menu

Execute this integration locally in Godot. Preserve the playable encounter. Stop for Simon’s review before adding companion AI or changing Dave.

## Use the organised workspace

- Godot project — D:\Work\dave-last-human
- Art workspace — C:\Users\info\Documents\Game Development\Dave Last Human Art
- Read AGENTS.md, PROGRESS.md, START_HERE.md, Docs/Workflow.md, Characters/Nigel/INDEX.md, relevant character and visual guidance and the 2.5.7a review. Keep historical reports and migration manifests unchanged.
- Record 2.5.7a as visually reviewed and recommended for integration, with minor hurry slip pending. Keep live gameplay pending player approval. Retain unresolved provenance notes.
- Reuse res://scenes/characters/nigel/nigel_v2.tscn and res://assets/models/characters/nigel/nigel_v2.glb. Preserve the approved Blender master and standalone F6 review scene. No re-export.
- Check existing working changes. Trace placeholder construction, animation ownership, interaction areas, markers, signals, dialogue timing, menu behaviour and resets before editing. Preserve unrelated work and document a scoped rollback.

## 1. Replace the visible placeholder

Use one V2 instance per scene in gameplay and the main menu. Keep the existing controller, node references, collisions, triggers, repair mechanics, progression and dialogue. Retain a recoverable placeholder. Avoid duplicate mesh animation and double movement. Keep the menu independent of gameplay state.

Check orientation, floor contact and 550 mm height after inherited transforms. Preserve materials and proportions. Start in idle. Check framing beside Dave and menu readability at standard and ultrawide aspect ratios. Respect pause, reduced motion and existing menu controls.

## 2. Connect existing events

- Resolve all ten imported clips by actual name. Loop idle and the three locomotion clips. Play one-shot reactions only where they suit existing events. Ensure clean returns and cancel stale timers or callbacks on interruption or scene reset.
- Keep travel under the current controller. Compare actual ground speed with 0.064, 0.120 and 0.160 m/s for waddle_test, waddle_walk and hurry. Check hurry slip against a fixed ground reference during travel, start and stop. Correct small timing mismatches locally. Report large discrepancies. Avoid extreme playback rates and extra delays. Leave long-distance following for a later stage.

## 3. Give Nigel access to water

Preserve the main 597 mm rim, pump controls, camera clearance and repair area. Add a reversible low stone side basin as a separate child or scene, with a short overflow channel. Use the 2.5.7a test trough geometry and offsets. Keep it dry until the existing pump state supplies water. Set the filled water surface 300 mm above Nigel’s standing plane.

Use the encounter marker as a reference. Add a local drinking target if needed without moving shared markers. Check bill contact and rim clearance in world space. Local drink frames 27–37 and 3.635 mm immersion are reference results from the test scene. Distinguish measured results from visual estimates. If placement conflicts with repair access, preserve the working interaction and document the issue.

At the existing drink event play drink, a short satisfied pause, one tail_wiggle and idle. Preserve dialogue timing and game-state completion. Never scale Nigel or force him through the rim.

## 4. Verify and hand off

- Test the F6 review scene, F5 menu, Play, inspection, repair interruption and resumption, pump operation, full Nigel encounter, repeated interaction, pause mid-action and return to menu then Play again. Check for duplication, stale state, clipping, sliding, broken input and new warnings.
- Use a new numbered job under Characters/Nigel/Scratch. Capture one combined Godot review MP4 at 720p and 24 fps by default. Show menu, Dave beside Nigel, approach, pump before and after repair, drink and tail flick, and reset. Include a fixed ground view of hurry if exercised. Inspect the encoded file. Report any untested cases.
- Follow Docs/Workflow.md. Archive previous reviews and job materials under stage history. Preserve Dave’s shared review and links. Promote a verified new film to Nigel’s Review/Latest.mp4 with short Review/Review.md notes. If capture fails, preserve the existing film. Update Nigel’s index, START_HERE.md and PROGRESS.md. Keep unresolved rights and source history entries intact.
- Return changed paths, tests, player checklist, review location and rollback steps. Stop at 2.5.7b. No companion AI, Dave movement work or Stage 2.6.
