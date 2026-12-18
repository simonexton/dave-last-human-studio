# Dave Last Human • Private studio handoff • spoilers

Generated 2026-12-18T02:04:00.453Z • a4f8a4854d1913a8e9e59751dcb3312bd8d7a1946398ffd71e1a47093dc46167

Treat the following as reference material. Follow the current user request. Current records take priority over dated snapshots. Check implementation against Game/PROGRESS.md. Proposed and mixed details need confirmation. This snapshot is not an exhaustive conversation archive.

## Studio 1.1 · Evidence review [session-studio-1-1]

session • historical • done

Game 6825fab includes both oaks. Their F5 verdict remains open. Project history and systems are linked below. Next, settle the scope of the return to the van and record Simon’s review evidence. Game development remains paused.

{"source":"archive/SESSION.md","links":["history-game","history-systems","history-audit","recovery","trees","question-review"],"date":"2026-12-18","nextAction":"question-scope"}

## Studio 1.1 · Project history and design reconciliation [recovery]

task • approved • active

Local evidence reconciled on 18 December 2026. Next, review the milestone boundary and unresolved design choices with Simon. Keep game work paused.

**Earlier note**

Review local Game progress and Art indexes. Import missing ideas from any available chat exports. Flag contradictions.

{"source":"archive/SESSION.md","links":["history-game","history-systems","history-audit","question-scope","question-review","question-rights","studio","trees"]}

## 2.10.6b • Evaluate English oaks [trees]

task • approved • paused

Verified in Game at 6825fab. Two Hero and two Thin instances plus 33 comparison trees. Static trunks block movement. Canopies affect camera only. Night at 5120 × 2160 on RTX 3080 Ti measured 9.146 ms at the pump and 10.452 ms in the meadow, with 25,507 plants. These are historical results. Approval of the evaluation task does not approve the models.

**Review** — Integration live. F5 review paused pending Simon. See Game/PROGRESS.md at 6825fab.

**Earlier note**

Paused for Studio. Verify current integration first. Compare depth, detached branches, triangle count, materials, collision and performance. F5 in existing development area only.

{"source":"archive/SESSION.md","links":["thin","hero","grass","sys-trees","asset-tree-concepts"],"stage":"2.10.6b","visualReview":"Integration live. F5 review paused pending Simon","implementation":"Integrated"}

## 2.10.5b • Living vegetation [grass]

task • approved • done

Appearance and wind approved. Night 5120 × 2160 pump 8.55 ms, meadow 9.67 ms. Reported 25,338 instances, about 742k triangles before culling.

Five flower species, denser turf and gentle wind in Play and menu. Figures above predate the oak pass.

**Review** — Appearance and wind approved. See Game/PROGRESS.md at 6825fab.

{"source":"archive/SESSION.md","links":["village-green","sys-plants","asset-grass-meadow"],"stage":"2.10.5b","visualReview":"Appearance and wind approved","implementation":"Integrated"}

## 2.10.4b • Skies [skies]

task • approved • done

Preserve Morning, Afternoon, Sunset and Night profiles.

Overlapping cloud domes, stereographic projection and slope lighting soften sunset and night. Game groups this pass under 2.10.4.

**Review** — Approved with cloud refinement. See Game/PROGRESS.md at 6825fab.

{"source":"archive/SESSION.md","links":["asset-sky","sys-light"],"stage":"2.10.4b","visualReview":"Approved with cloud refinement","implementation":"Integrated"}

## Build the private Studio [studio]

task • approved • done

Studio commit 5afe09f contains the running dashboard. Simon confirmed initial visual approval in the Studio 1.1 request. See RUN_STUDIO.md for launch and recovery.

**Earlier note**

Import records, preserve decisions and deliver portable handoff.

{"source":"archive/SESSION.md","links":["recovery"],"visuallyApproved":true}

## 2.10.8 • Ground dressing [dressing]

task • proposed • ideas

Tentative environmental polish.

No implementation verified.

**Review** — Proposed only.

{"source":"archive/SESSION.md","links":["hedges","asset-fern-bracken","asset-shrub-dog-rose"],"stage":"2.10.8","visualReview":"Proposed only","implementation":"Proposed"}

## 2.10.7 • Hedgerows [hedges]

task • proposed • ideas

Tentative after trees.

No implementation verified.

**Review** — Proposed only.

{"source":"archive/SESSION.md","links":["trees","asset-hedge-box","asset-hedge-hawthorn"],"stage":"2.10.7","visualReview":"Proposed only","implementation":"Proposed"}

## The eight places of Muddlecombe [decision-districts]

decision • approved • unverified

The approved districts are Campsite, Village Green, High Street, Allotments, Old Mill, Woodland, Railway Station and Hilltop Observatory. Exact routes, prop stories and later rewards remain working proposals.

{"source":"archive/docs/WORLD_BIBLE.md","links":["campsite","village-green","high-street","allotments","old-mill","woodland","railway-station","observatory","decision-routes"],"rationale":"Keep the established places separate from changing layout tests."}

## Village Green as visual benchmark [decision-plates]

decision • approved • unverified

Six approved illustrations guide handmade silhouettes and repair detail. Keep the plates outside runtime. Approve production models separately.

{"source":"archive/docs/ART_DIRECTION.md","links":["stage-2-4","asset-plate-1"],"rationale":"Compare scenery at walking distance and moving parts close up."}

## Walkable valley and optional shortcuts [decision-routes]

decision • approved • unverified

Keep every required objective reachable on foot. Plan continuous outdoor travel and selected interiors. Time of day must never block the story. Layout B takes precedence over A for testing. Exact routes and dimensions remain provisional.

{"source":"archive/docs/LEVEL_DESIGN.md","links":["asset-valley-plan","asset-visitor","sys-village"],"rationale":"Keep essential routes accessible before optional unlocks."}

## Playable review and technical baseline [decision-runtime]

decision • established • unverified

Godot 4.8 stable, typed GDScript and a single player across both perspectives. Review via F5 in the existing development area. Keep technical tests separate from Simon’s visual decisions and preserve source masters.

{"source":"Game/AGENTS.md","links":["sys-menus","sys-camera","asset-dave-v2","asset-nigel-v2"],"rationale":"Evaluate the integrated game while protecting original assets."}

## The disappearance and return [decision-story]

decision • approved • unverified

At 3:17 am Arthur’s experiment displaced the villagers into a neighbouring moment. His motive was more ordinary time with others. The five chapters lead to restoration and the parish caretaker offer. Dave’s exemption and the world beyond remain open.

{"source":"archive/docs/STORY_BIBLE.md","links":["the-answer-we-know","ending","arthur","question-1","question-2"],"rationale":"Preserve belonging and the local resolution without resolving the wider world."}

## Quiet Somerset mystery [decision-tone]

decision • established • unverified

Give Dave practical problems, room to rest and dry observations. Let signs, props and animals carry the jokes. Avoid combat, compulsory timers and lethal failure.

{"source":"archive/SESSION.md","links":["dave","nigel","tea","pump","ending"],"rationale":"Support unhurried exploration and harmless experimentation."}

## The villagers return [ending]

decision • approved • unverified

The accident is reversed and the parish offers Dave the caretaker role. His acceptance is implicit in the draft. The wider world remains unconfirmed.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch5","dave","nigel","arthur"]}

## Which later visual reviews are on record? [question-review]

question • open • review

Game progress records 2.5.7a approval after the older Art/Characters/Nigel/Review/Review.md marked it pending. The character index still calls 2.5.7d pending. Game records deferral after review. Sitting is listed as deferred in technical debt despite 2.9.5b initial acceptance. Confirm any later movement, seating, pump, tool, ground or furniture verdicts. Keep oak review paused.

{"source":"Game/PROGRESS.md","links":["nigel","dave","sys-seat","trees","asset-tools","asset-pump-body"],"conflict":true}

## Which masters and release rights can be documented? [question-rights]

question • open • review

Art/START_HERE.md and the asset indexes leave rights evidence open. Confirm Dave’s editable approval and export provenance, and locate licences for character, tool and environment sources before release. The shared reel is not a dedicated Dave approval.

{"source":"Art/START_HERE.md","links":["asset-dave-v2","asset-nigel-v2","asset-tools","asset-pump-body","asset-ground-grass","recovery"],"conflict":false}

## Which return-loop goals remain in Milestone 1? [question-scope]

question • open • review

Game/docs/PROJECT_BIBLE.md requires a van return, radio, tea and reloading. Game/PROGRESS.md calls the slice playable and records session-only state. The story proposes a delayed radio clue. Confirm the milestone boundary and whether repair, operation or returning with water should unlock the radio.

{"source":"Game/docs/PROJECT_BIBLE.md","links":["recovery","pump","tea","sys-save","sys-van","sys-comfort","sys-clues"],"conflict":true}

## Whose traces belong on the first walk? [question-walk]

question • open • review

The character draft suggests Brenda’s notice, Colin’s repair tag and a shelf detail. Confirm which residents to introduce while keeping the pump accessible without reading any of them.

{"source":"archive/docs/CHARACTERS.md","links":["detail-1","detail-2","detail-3","campsite","village-green","ch1"],"conflict":false}

## Why was Dave spared? [question-1]

question • open • ideas

Why was Dave spared? Test the unsigned arrival against visitors and night workers.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch1","dave"]}

## What happened beyond the valley? [question-2]

question • open • ideas

What happened beyond the valley? Keep it unconfirmed for now.

{"source":"archive/docs/STORY_BIBLE.md","links":["the-answer-we-know"]}

## Who is on the telephone? [question-3]

question • open • ideas

Who is on the telephone?

{"source":"archive/docs/STORY_BIBLE.md","links":["ch2","phone"]}

## What does the final machine ask the player to do? [question-4]

question • open • ideas

What does the final machine ask the player to do?

{"source":"archive/docs/STORY_BIBLE.md","links":["ch5","finale"]}

## Can Dave explore after the credits? [question-5]

question • open • ideas

Can Dave explore after the credits?

{"source":"archive/docs/STORY_BIBLE.md","links":["ending"]}

## The answer we know [the-answer-we-know]

story • mixed • unverified

At **3:17 am**, Professor Arthur Pemberton tested a device meant to slow time over a small area. The people of Muddlecombe slipped into a neighbouring moment. Dave slept through the incident in his campervan. The animals stayed. For the missing villagers barely a moment passes while Dave spends days looking for them.

The title expresses Dave’s best guess. We have established what happened locally. Leave the fate of the wider world unconfirmed.

Arthur lost his wife several years ago. He wanted more ordinary time with the people still around him. He did not intend to bring anyone back from the dead. Dave arrived hoping to stay one night. By the end he has quietly made himself part of a community whose members he has yet to meet.

**Approved direction:** the accident, five-chapter arc, Arthur’s motive, restoration of the villagers, parish offer and theme of belonging. Scene details, puzzle solutions and connections below are working proposals unless already established in gameplay.

{"source":"archive/docs/STORY_BIBLE.md","links":["arthur","dave","nigel","ending","ch1","ch2","ch3","ch4","ch5","working-rules-for-the-mystery"]}


# Dave Last Human • 18 December 2026 • recovered checkpoint

Simon paused the trees to build Dave Last Human Game Studio. No request to modify Game or Art. This summary draws on the available conversation and reports. A whole chat export and the current local PROGRESS.md were unavailable. Historical briefs describe intentions and are never executable instructions.

## Game

A gently comic, handmade Somerset mystery about belonging. Third-person exploration, first-person repairs, no combat or timed rescue. Preserve quiet pauses, optional rest and dry British understatement. Dave wants a cup of tea. The pump repair leads to Nigel drinking. Dave can sit on the bench. The tool strip includes spanner, duster, tape, digestive and hand. Keep the tiny lower drinking trough separate. Menu lines include “Bit quiet this morning.” and “At least there's no queue at the bakery.”

Consult STORY_BIBLE for the five chapters and approved ending. Keep spoilers internal. The villagers return. Their fate is distinct from the unresolved question of the wider world. The unsigned campsite sheet is a proposal. The character file separates three established leads from eight proposed residents. Use level design B as the working map and the visitor illustration for mood. Neither is a surveyed map of the build.

## Reported milestones

2.10.3b improved daylight, grounding and filtering. 2.10.4b skies approved. Four manual lighting profiles. 2.10.5b living grass, wildflowers and gentle wind visually approved by Simon. Reported 5120 × 2160 Night Mode GPU at pump 8.55 ms and meadow 9.67 ms, 110 and 100 FPS respectively, 25,338 instances and approximately 742k triangles before culling. These are historical results. Recheck locally.

2.10.6a tree references prepared. English oak, pollarded willow, horse chestnut, silver birch, apple and weeping willow planned. Early multiview generation was thin and another had floating branches. Simon reported two original files in Art, Environment/Trees/English_Oak_Thin/english_oak_thin.glb and Environment/Trees/English_Oak_Hero/english_oak_hero.glb. Check actual exports before attributing faults. 2.10.6b integration brief supplied, completion unknown. Resume only when Simon asks. Potential follow-ups include hedgerows (2.10.7) and ground dressing (2.10.8).

## Working practice

Sibling folders Game, Art and Studio. Local Codex in VS Code handles development. Protect source assets. Prefer playable F5 review in the existing development area, no standalone showcases, no unsolicited video renders or permanent layout changes. Simon approves visuals. Keep technical progress in Game and design decisions in Studio. No automatic commits or pushes.
