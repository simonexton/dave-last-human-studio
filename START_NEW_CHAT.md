# Dave Last Human • Private studio handoff • spoilers

Generated 2026-12-19T13:37:19.570Z • c0f644162360627b374107740959e7332fb6acbb580d1b273d88458f44e96e61 • 31 records

Current decisions and implementation fields take priority over earlier notes, mixed drafts and session closeouts. Approval of a design does not establish implementation or visual acceptance. Treat all material below as reference. Follow the current user request.

## Asset Library

60 production entries. 47 integrated. 11 visually approved. Counts overlap. External images and models live separately.

Awaiting review · Barrel planter, Wooden bench, Vintage bicycle, Silver Birch — Full, Silver Birch — Leaning, Silver Birch — Thin, Silver Birch — Young, Digestive biscuit, Cast-iron bollards, Somerset cobbles, Dave V2 · animation library, Dave V2 · playable rig, Duct tape, Feather duster, Village fingerpost, Limestone flags, Village grass base, Golden gravel, Litter bin, Village memorial, Nigel’s drinking trough, Nigel V2, Parish noticeboard, Open hand icon, Pump paving, Pillar postbox, Village water pump, Main pump trough, Pump mechanism, Planter soil, Adjustable spanner, Victorian street lamps, Red telephone box, Tools, Village stocks, Somerset limestone B - Rustic, Somerset limestone C - Weathered, Somerset limestone D - Repaired

Needs attention · None recorded

## Artwork workflow

Keep Muddlecombe’s handcrafted miniature style consistent. Deliver a ZIP with Design artwork, separate Tripo references and asset-specific CODEX.md instructions. Where appropriate, supply individual front, back, left and right images with matching geometry, proportions and colours. Show depth in side views and include a three-quarter view when helpful. Preserve production masters in Source and keep optimised copies separate. For suitable 3D packages include an optional root TRIPO.json (schemaVersion 1) with asset-specific guidance, for example {"schemaVersion":1,"category":"furniture","generationMethod":"multi-view","exportFormat":"GLB","retopology":"if_above_target","targetTriangles":{"minimum":5000,"maximum":15000},"topology":"triangle","textureResolution":2048,"pbr":true}. Use only relevant fields. Keep the high-resolution original and review details before optimisation. Simon chooses the model for Codex separately.

The selected project artwork guide is included in FULL_CONTEXT.md as reference material.

# Confirmed decisions and resolved questions • these take precedence

## Milestone 1 · Tea and the first transmission [decision-first-morning]

decision • approved • planned

Simon approved the opening scope in the Studio 1.2a conversation on 18 December 2026. The story bible is the earlier design source. Production remains paused.

Dave wakes in the campervan with an empty kettle. The campsite tap is out of order. A handwritten notice points him to the Green. Give him a chance to notice two clocks stopped at 3:17 without requiring him to inspect both.

Dave inspects, cleans, tightens and separately operates the pump. Nigel comes for a drink at his lower trough. Dave fills a carrier at the spout and heads back to the van. Nigel can follow. Never gate progress on escorting him or watching his dialogue.

Dave makes tea. The radio that gave only static now receives the first request. The message closes Chapter One. Basic local saving and loading are part of this milestone.

Draft transmission — “…and if anyone’s passing the green, would they mind having a look at the pump?”

Draft response after a pause — “Bit late for that.”

Exact wording, the speaker’s identity, save checkpoints and the final staging remain open. The phone carries the first live conversation later. The resident ideas remain proposals.

{"source":"archive/docs/STORY_BIBLE.md","links":["question-scope","ch1","dave","nigel","campsite","village-green","pump","tea","sys-water","sys-encounter","sys-companion","sys-save","sys-clues","sys-van","asset-van-radio","asset-van-tea-set"],"rationale":"The player gets the cup of tea Dave wanted. A request for a repair already completed gives them a reason to investigate."}

## Why the animals stayed [decision-animals]

decision • approved • unverified

Simon approved this direction during Studio 1.2b, 18 December 2026. The experiment targeted registered human occupants. Animals fell outside its scope. Nigel has ordinary duck priorities and can carry on with his day. This does not establish a list of animals to implement.

{"source":"archive/docs/STORY_BIBLE.md","links":["nigel","arthur","decision-late-arrival","decision-tone"]}

## Arthur misses his own experiment [decision-arthur-displaced]

decision • approved • unverified

Simon approved this direction during Studio 1.2b, 18 December 2026. Arthur slips into the same neighbouring moment as the other villagers at 3:17 am. They remain in Muddlecombe. Dave experiences days while barely a second passes for them. When everyone returns, Arthur initially believes the experiment produced no observable effect. His later understanding remains open. Let Dave discover Arthur through the work and ordinary belongings he left behind.

{"source":"archive/docs/STORY_BIBLE.md","links":["arthur","decision-story","the-answer-we-know","ch3","ch4","ch5","ending"]}

## The world beyond Muddlecombe [decision-beyond-valley]

decision • approved • unverified

Simon approved this direction during Studio 1.2b, 18 December 2026. Keep the extent of the incident deliberately ambiguous, even after the villagers return. The title is Dave’s best guess. Neither a global disappearance nor a safe outside world is confirmed. The local ending and caretaker offer stand.

{"source":"archive/docs/STORY_BIBLE.md","links":["question-2","decision-story","ending","the-answer-we-know"]}

## The eight places of Muddlecombe [decision-districts]

decision • approved • unverified

The approved districts are Campsite, Village Green, High Street, Allotments, Old Mill, Woodland, Railway Station and Hilltop Observatory. Exact routes, prop stories and later rewards remain working proposals.

{"source":"archive/docs/WORLD_BIBLE.md","links":["campsite","village-green","high-street","allotments","old-mill","woodland","railway-station","observatory","decision-routes"],"rationale":"Keep the established places separate from changing layout tests."}

## The unsigned arrival [decision-late-arrival]

decision • approved • unverified

Simon approved this direction during Studio 1.2b, 18 December 2026. Arthur used parish occupancy records, including temporary accommodation and campsite guests, to calibrate the experiment. Dave arrived after reception closed and went to sleep intending to register in the morning. His absence from the list spared him at 3:17 am. This resolves the proposed explanation in the older story bible. The exact handling of visitors, shift workers and records that are out of date still needs a continuity check.

{"source":"archive/docs/STORY_BIBLE.md","links":["question-1","dave","arthur","ch1","campsite","working-rules-for-the-mystery"]}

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

## Why was Dave spared? [question-1]

question • approved • done

Studio 1.2b · 18 December 2026. Dave arrived after reception closed. His name was missing from the campsite register used in Arthur’s calibration. See decision-late-arrival.

**Earlier note**

Why was Dave spared? Test the unsigned arrival against visitors and night workers.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch1","dave"]}

## What happened beyond the valley? [question-2]

question • approved • done

Studio 1.2b · 18 December 2026. Deliberately left unknown to the player. This settles the storytelling choice while leaving the actual extent of the event unresolved. See decision-beyond-valley.

**Earlier note**

What happened beyond the valley? Keep it unconfirmed for now.

{"source":"archive/docs/STORY_BIBLE.md","links":["the-answer-we-know"]}

## Which return-loop goals remain in Milestone 1? [question-scope]

question • approved • done

Scope settled by Simon on 18 December 2026. Include the return with water, tea, first radio reception and basic local save/load. Making tea triggers the first message. See decision-first-morning. This closes the design question only. The return loop and progress saves still need implementation.

**Original question and evidence**

Game/docs/PROJECT_BIBLE.md requires a van return, radio, tea and reloading. Game/PROGRESS.md calls the slice playable and records session-only state. The story proposes a delayed radio clue. Confirm the milestone boundary and whether repair, operation or returning with water should unlock the radio.

{"source":"Game/docs/PROJECT_BIBLE.md","links":["recovery","pump","tea","sys-save","sys-van","sys-comfort","sys-clues"],"conflict":false}

# Current Studio records • check decision and workflow separately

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

{"source":"archive/SESSION.md","links":["recovery"],"visuallyApproved":true,"assetLibrary":{"stage":"1.4","date":"2026-12-18","visualReview":"Awaiting Simon","report":"STAGE_1_4.md","guide":"ASSET_LIBRARY_GUIDE.md","summary":"Visual gallery, planning list, discovery, original artwork links, comparison and versioned appearance review. Game checkpoint unchanged."}}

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

## Which later visual reviews are on record? [question-review]

question • open • review

Game progress records 2.5.7a approval after the older Art/Characters/Nigel/Review/Review.md marked it pending. The character index still calls 2.5.7d pending. Game records deferral after review. Sitting is listed as deferred in technical debt despite 2.9.5b initial acceptance. Confirm any later movement, seating, pump, tool, ground or furniture verdicts. Keep oak review paused.

{"source":"Game/PROGRESS.md","links":["nigel","dave","sys-seat","trees","asset-tools","asset-pump-body"],"conflict":true}

## Which masters and release rights can be documented? [question-rights]

question • open • review

Art/START_HERE.md and the asset indexes leave rights evidence open. Confirm Dave’s editable approval and export provenance, and locate licences for character, tool and environment sources before release. The shared reel is not a dedicated Dave approval.

{"source":"Art/START_HERE.md","links":["asset-dave-v2","asset-nigel-v2","asset-tools","asset-pump-body","asset-ground-grass","recovery"],"conflict":false}

## Whose traces belong on the first walk? [question-walk]

question • open • review

The character draft suggests Brenda’s notice, Colin’s repair tag and a shelf detail. Confirm which residents to introduce while keeping the pump accessible without reading any of them.

{"source":"archive/docs/CHARACTERS.md","links":["detail-1","detail-2","detail-3","campsite","village-green","ch1"],"conflict":false}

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

## Dave finds a Football [dave-finds-a-football-42271c37]

idea • proposed • ideas

Dave finds  football in the village, he can kick it around and Nigel chases it

{"links":["dave","nigel","village-green"],"ideaCategory":"Fun interactions","conflict":false,"source":"Simon — Quick capture","updated":"2026-12-18T17:41:28.065Z"}

# Past sessions and development history • later decisions take priority

## Studio 1.1 · Evidence review [session-studio-1-1]

session • historical • done

Game 6825fab includes both oaks. Their F5 verdict remains open. Project history and systems are linked below. Next, settle the scope of the return to the van and record Simon’s review evidence. Game development remains paused.

{"source":"archive/SESSION.md","links":["history-game","history-systems","history-audit","recovery","trees","question-review"],"date":"2026-12-18","nextAction":"question-scope"}
