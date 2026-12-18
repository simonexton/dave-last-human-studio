# Dave Last Human — Asset housekeeping before Stage 2.6

Run locally on Windows after Stage 2.5.7a finishes. Perform the audit now. Propose a migration and a short AGENTS.md addition for review. This first pass is read-only. Return the report in chat. Do not delete, move, rename, repack or edit files, launch an import, change settings or start Stage 2.6.

## 1. Find the space and protect the work

- Read applicable project guidance. Inventory C:\Users\info\Downloads\Dave Last Human recursively, including hidden files. Restrict inventory to this directory. Skip junctions and symlinks, log unreadable paths and avoid double-counting hard links. Identify the active Godot project from the workspace and 2.5.7a report. Only inspect relevant project dependencies.
- Report folder sizes, the ten largest files, totals by type and likely savings. Show separate totals for review videos, raw render sequences, other caches, Blender backups and editable sources. Distinguish file sizes from actual allocated space if relevant. Confirm duplicate content with SHA-256 before calling it identical. Identical files can still have separate consumers.
- Protect all original Tripo files, reference art, textures, editable .blend files, .glb and .fbx files, scripts, stage briefs, reports, test assets and Godot resources by default. Protect the last working backup of each asset. Do not classify files by extension alone.
- Locate Nigel_Gestures_Test_001\Nigel_Gestures_Test.blend, the ten-action source candidate. Check the 2.5.7a report for the actual export source and output paths. Protect Nigel_Godot_Test_001 and the current Godot import. Preserve Nigel_V2_Master.blend, the refined rig checkpoint, Dave’s animated blend and dave_v2.glb. Verify Dave’s actual Godot source before choosing a new master.
- Inspect Blender references via read-only background inspection with embedded script execution disabled if available. Check external images, packed data, linked libraries, caches, missing files, actions and relative paths. Inspect relevant scripts, reports and review HTML for hard-coded paths and referenced media. Check Godot references and import paths. Mark unknown dependencies as unresolved.
- Identify disposable candidates only after validation. For example, frames generated for a completed render with a verified decodable final video, or redundant intermediate videos covered by that final video. Protect unique footage and artwork. Record if removing a preview will break an old review player. Treat .blend1 as a recovery copy and keep it if the newer file fails to reopen or contains different work that may matter.

## 2. Return a decision table

Group exact paths under Keep active, Archive intact, Candidate for Recycle Bin, and Unresolved. Include reason, dependency status and size per group. For frame sequences, include exact directory, pattern, frame range and count. Give conservative reclaimable space excluding archived or uncertain items. Moving files on the same drive does not reclaim space. Propose precise actions and stop for approval.

## 3. Proposed long-term layout and migration

Propose a durable working folder outside Downloads and outside the directory containing project.godot, preferably a sibling named Dave Last Human Art. Check for existing asset conventions first. Keep the current Godot project and its runtime resource paths in place.

- Characters/Nigel/Source — original inputs, references and texture dependencies
- Characters/Nigel/Blender — current editable master, pending candidate and last approved checkpoint
- Characters/Nigel/Review — latest combined review and concise report
- Characters/Nigel/Scripts — reusable scripts with relative or configurable paths
- Characters/Dave — same layout, with the same convention for future props and locations
- Docs — stage briefs, asset manifest and handoff notes
- Scratch — isolated temporary job directories
- Archive — historical checkpoints and unique supporting material

After separate migration approval, copy first and preserve relative dependencies. Verify hashes before any intentional relinking. Fix paths on new copies only. Reopen from the destination, confirm there are no active dependencies back into Downloads, validate textures, rigs and clips, and test export in staging. Keep an independent recoverable backup. Record the old-to-new mapping and rollback instructions. Never assume migration approval permits deleting originals. Use the Recycle Bin only for separately approved paths. If unavailable, stop instead of permanently deleting.

## 4. Proposed AGENTS.md policy for future runs

- Read the asset manifest for authoritative source, approved checkpoint, exporter, review path and Godot destination. Do not rely on prior numbered test folders or Downloads paths.
- Work on a candidate copy. Promote only after review. Keep the previous approved checkpoint and source backups. Never overwrite an approved master during an experiment.
- For visual changes produce one combined review MP4 at 720p and 24 fps by default, plus one concise report. Generate separate clips, full-resolution stills and HTML players only on request. For nonvisual checks prefer text results.
- Stream renders to the encoder when practical. Otherwise use a unique scratch directory and a manifest of job-owned temporary files. Verify final playback, expected duration, resolution and first/middle/last frames. Remove only temporary files created by that same job after successful validation. Preserve failed work for diagnosis and report its size. Never sweep other folders. If a new review is pending, retain the last approved review until sign-off.
- Keep source art, scripts and review media outside the Godot import tree. Publish only required runtime assets to stable project paths during approved integration. Report all output paths, retained scratch and sizes. Never purge user files automatically.
