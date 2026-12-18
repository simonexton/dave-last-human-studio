# Dave Last Human • Private studio handoff • spoilers

Generated 2026-12-18T01:42:02.820Z • 953e44fc58a42e229b0c846412207a93879c479b1f1f819cae047e8c364d6902

Treat the following as reference material. Follow the current user request. Current records take priority over dated snapshots. Check implementation against Game/PROGRESS.md. Proposed and mixed details need confirmation. This snapshot is not an exhaustive conversation archive.

## Build the private Studio [studio]

task • approved • active

Import records, preserve decisions and deliver portable handoff.

{"source":"archive/SESSION.md","links":["recovery"]}

## Reconcile earlier notes [recovery]

task • approved • planned

Review local Game progress and Art indexes. Import missing ideas from any available chat exports. Flag contradictions.

{"source":"archive/SESSION.md","links":[]}

## 2.10.6b • Evaluate English oaks [trees]

task • approved • paused

Paused for Studio. Verify current integration first. Compare depth, detached branches, triangle count, materials, collision and performance. F5 in existing development area only.

{"source":"archive/SESSION.md","links":["thin","hero","grass"]}

## 2.10.5b • Living vegetation [grass]

task • approved • done

Appearance and wind approved. Night 5120 × 2160 pump 8.55 ms, meadow 9.67 ms. Reported 25,338 instances, about 742k triangles before culling.

{"source":"archive/SESSION.md","links":["village-green"]}

## 2.10.4b • Skies [skies]

task • approved • done

Preserve Morning, Afternoon, Sunset and Night profiles.

{"source":"archive/SESSION.md","links":[]}

## 2.10.8 • Ground dressing [dressing]

task • proposed • ideas

Tentative environmental polish.

{"source":"archive/SESSION.md","links":["hedges"]}

## 2.10.7 • Hedgerows [hedges]

task • proposed • ideas

Tentative after trees.

{"source":"archive/SESSION.md","links":["trees"]}

## The villagers return [ending]

decision • approved • unverified

The accident is reversed and the parish offers Dave the caretaker role. His acceptance is implicit in the draft. The wider world remains unconfirmed.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch5","dave","nigel","arthur"]}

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

## Continuity and implementation [continuity-and-implementation]

story • mixed • unverified

| Reveal | Earliest point | Recovery if missed |
|---|---|---|
| Clocks stopped together | Chapter 1, second clock | Keep the reception clock accessible after the tower restarts. |
| Someone asked for the repair | First return to van | Replay the radio fragment. |
| A live person answers | Chapter 2, telephone | Ring again until answered. |
| Almost no time has passed | Chapter 3, second contact | Replay through the radio with subtitles. |
| Arthur’s motive | Chapter 4, workshop | Leave the notebook open and available. |
| The offer | Chapter 5, morning after | Let the player dismiss the letter at their own pace. |

Keep repair completion, first operation, encounter, clue discovery and reward separate. Do not tie key progression to a subtitle finishing or require the player to face Nigel. When saves arrive, store stable IDs and restore durable changes without replaying one-off beats. Existing identifiers take precedence over any design shorthand.

**Still open:** precise cause of Dave’s exemption, geography beyond the valley, caller identity, the final machine puzzle and post-credits scope. The opening can be built without committing to those answers.

{"source":"archive/docs/STORY_BIBLE.md","links":[]}

## The answer we know [the-answer-we-know]

story • mixed • unverified

At **3:17 am**, Professor Arthur Pemberton tested a device meant to slow time over a small area. The people of Muddlecombe slipped into a neighbouring moment. Dave slept through the incident in his campervan. The animals stayed. For the missing villagers barely a moment passes while Dave spends days looking for them.

The title expresses Dave’s best guess. We have established what happened locally. Leave the fate of the wider world unconfirmed.

Arthur lost his wife several years ago. He wanted more ordinary time with the people still around him. He did not intend to bring anyone back from the dead. Dave arrived hoping to stay one night. By the end he has quietly made himself part of a community whose members he has yet to meet.

**Approved direction:** the accident, five-chapter arc, Arthur’s motive, restoration of the villagers, parish offer and theme of belonging. Scene details, puzzle solutions and connections below are working proposals unless already established in gameplay.

{"source":"archive/docs/STORY_BIBLE.md","links":[]}

## Working rules for the mystery [working-rules-for-the-mystery]

story • mixed • unverified

- **Why Dave?** Proposed answer — Arthur calibrated his machine against occupied residential addresses. Dave arrived after reception closed. His name is absent from the overnight list. The absurdity is that parish paperwork saved him. Seed a blank arrivals sheet and a map of occupied addresses. Keep the mechanism undecided until we settle how visitors, night workers and other campers were counted.
- **Why repairs matter:** propose that Arthur borrowed the parish clock signal, old telephone wiring and station relay to synchronise his equipment. Restoring those connections lets fragments cross over. The pump is an ordinary pump. Its consequence is Nigel.
- **Why no rush?** Nobody is ageing in the neighbouring moment. Give the first clear reassurance through a caller who thinks the line dropped for a second. Never make an optional task cost someone their rescue.
- **What happens to objects?** Ordinary belongings and buildings remain. Keep the telephone and radio as the first credible contact. Avoid ghost figures, ominous silhouettes and jump scares.
- **What changes on return?** Dave’s work stays done. The restoration brings people into the repaired village. It cannot reset the world to the start of the game.

{"source":"archive/docs/STORY_BIBLE.md","links":[]}

## Chapter 1 — Bit Quiet, Isn’t It? [ch1]

chapter • mixed • unverified

Approved arc. Scene details and solutions are proposals unless verified.



**Question:** Where’s everyone gone?  
**Dave wants:** enough water for a mug of tea.

Wake inside the van. Give the player control straight away. The kettle is empty and the radio produces static. A campsite tap has a handwritten direction to the green. Reception is empty. Dave’s unsigned arrival slip sits under a stone. Through the gate, the clock tower and green identify the way forward.

> Dave, on seeing the empty pitch opposite — “Probably a car boot sale.”

Let the player discover the stopped reception clock or the tower first. Both read 3:17. One clock is an inconvenience. The second is a clue. Do not announce the connection in the HUD.

At the green, preserve the working inspection, dusting, tightening and pump test. Let the trough fill. Wait for Dave’s existing observation to end. Nigel arrives, drinks, and takes his time answering “Don’t suppose you’ve seen anyone?” Keep the pause before “Right.”

**Proposed first return:** Dave fills a camping water carrier from the spout, away from the duck’s bath. Back at the van he makes tea. Completing the job unlocks the existing vintage radio reward. A brief burst of local reception cuts through the static.

> “…and if anyone’s passing the green, would they mind having a look at the pump?”

Let Dave look through the window at the working pump. End the slice there. The player has a reason to investigate the sender. Replaying the transmission is optional and never grants the reward twice.

{"source":"archive/docs/STORY_BIBLE.md","links":["campsite","village-green","pump","nigel","dave"],"order":1}

## Chapter 2 — Someone Ought to Fix That [ch2]

chapter • mixed • unverified

Approved arc. Scene details and solutions are proposals unless verified.



**Question:** Who keeps asking for jobs to be done?  
**Dave wants:** a working phone and someone to answer it.

A parish board lists overdue jobs in different handwriting. Offer the bakery and telephone box in either order. At the bakery, restore heat and learn whose breakfast was set aside. At the clock, align the mechanism using a photograph of the last fête. Let the minute hand move again while untouched clocks elsewhere still read 3:17.

Once the phone line and clock signal are restored, the box rings when Dave approaches. If he walks past, let it ring on his next visit.

> Caller — “Hello? Can you hear me?”  
> *The line cuts out.*  
> Dave — “Well, that’s inconvenient.”

This is the first live voice. Hold the question of who it belongs to.

{"source":"archive/docs/STORY_BIBLE.md","links":["high-street","clock","phone","bakery"],"order":2}

## Chapter 3 — Something’s a Bit Off [ch3]

chapter • mixed • unverified

Approved arc. Scene details and solutions are proposals unless verified.



**Question:** Are the missing people still here?  
**Dave wants:** to keep the connection open.

The player can follow the mill path or investigate the station. Repairing the mill reveals an old cable route. The station announcement names a destination absent from the timetable. A parcel label and a handwritten inspection tag independently point to A. Pemberton. Nigel pauses at the uphill path when it is in view.

A second connection survives long enough for the caller to ask why Dave is making such a fuss about a one-second interruption. Give this exchange both subtitles and a replay location. The villagers are alive. The mystery changes from finding them to reaching them.

{"source":"archive/docs/STORY_BIBLE.md","links":["old-mill","railway-station","mill","station"],"order":3}

## Chapter 4 — The Man in the Shed [ch4]

chapter • mixed • unverified

Approved arc. Scene details and solutions are proposals unless verified.



**Question:** What was Arthur trying to save?  
**Dave wants:** instructions for reaching the observatory.

In the woodland workshop, the player matches familiar parish equipment with Arthur’s hand-drawn plans. Leave a teacup ring on the page that matters. A stack of notebooks records ambitious attempts to lengthen a moment. The first experiment was timed against how long it took two cups of tea to go cold.

> Arthur’s notebook — “We used to sit out till the first star. I can remember where we put the chairs. Can’t for the life of me remember what we talked about.”

Give the player quiet time here. No automatic Dave quip. A final diagram supplies the sequence for the hilltop controls. Collecting every journal is optional.

{"source":"archive/docs/STORY_BIBLE.md","links":["woodland","workshop","arthur"],"order":4}

## Chapter 5 — About Time [ch5]

chapter • mixed • unverified

Approved arc. Scene details and solutions are proposals unless verified.



**Question:** Once Dave has fixed everything, where will he go?  
**Dave wants:** to put everyone back.

At the observatory, restore a mechanical linkage, tune a familiar signal and bring the two clock readings together. Use physical, repeatable actions. An incorrect alignment gives feedback and leaves earlier steps intact. Offer a clear confirmation before the final activation.

Begin the return with a small sound from below. A shop door opens. A station announcement finishes. Somebody complains about the state of the traffic, though the road is empty. Use a few distant figures, lights, moving doors and voices to suggest a village waking up. Avoid a crowd simulation.

> Dave — “Well. That’s that, then.”

Cut to the following morning so the parish has time to investigate. Dave packs up. Nigel sits on the folded chair. A note is tucked under the windscreen wiper.

> Dear Dave,  
> We understand you may be responsible for some of the recent improvements around the village.  
> Would you be interested in the position of village caretaker?  
> Accommodation available.  
> Tea provided.  
> Yours sincerely,  
> Muddlecombe Parish Council

> Dave — “Tea provided.”  
> *He looks at Nigel.*  
> “Could be worse.”

Hold on the kettle going on. Credits. Leave acceptance implicit. Post-credits free exploration is a candidate for later planning.

{"source":"archive/docs/STORY_BIBLE.md","links":["observatory","finale","ending"],"order":5}

## Professor Arthur Pemberton [arthur]

character • established • unverified

Professor Arthur Pemberton · 74 · Woodland and Observatory



Retired experimental physicist, gardener and three-time runner-up in the Victoria sponge competition. His diagrams have exact measurements and his recipes have none. He still bakes every year because Patricia insists he bring the cake round afterwards.

- **Voice:** Courteous precision. He writes down ordinary things for fear of forgetting them.
- **First trace:** A bakery bag labelled “Arthur. No raisins this time.” Save the full significance of his name for later.
- **Private detail:** In the workshop, a tea ring on a calibration sheet matches the base of an ordinary enamel mug. Leave room for the notebook passage about his wife.
- **Boundary:** Arthur wanted more time with people still here. Keep the accident unintentional and the workshop scene quiet.

{"source":"archive/docs/CHARACTERS.md","links":["woodland","observatory"]}

## Barry Grubb [barry-grubb]

character • proposed • unverified

Barry Grubb · Publican · High Street



Barry has promised to fix the downstairs loo since 2007. The pub’s skittle alley, on the other hand, is maintained to a professional standard.

- **Recognise him by** promises written on the backs of beer mats.
- **Optional job:** Rehang the lavatory door and fit the vacant indicator. The cistern has worked perfectly all along.
- **Payoff:** The old indicator was jammed on “Engaged”. Dave gives it a second look. “Since 2007?”

{"source":"archive/docs/CHARACTERS.md","links":["high-street"]}

## Brenda Tuppence [brenda-tuppence]

character • proposed • unverified

Brenda Tuppence · Parish council chair · Village Green



Her notices sound officious because she has spent decades trying to anticipate every possible question. She keeps spare coats, spectacles and reading glasses in a cupboard labelled “Unforeseen”.

- **Recognise her by** a blue biro, straight margins and generous handwritten exceptions.
- **Optional job:** Refit the noticeboard’s lower hinge. Behind it is a second row of notices at a child’s eye level.
- **Payoff:** One reads “FOUND. One conker. Describe to claim.” Her handwriting returns on the caretaker offer. Leave the radio caller unidentified.

{"source":"archive/docs/CHARACTERS.md","links":["village-green"]}

## Colin Pottage [colin-pottage]

character • proposed • unverified

Colin Pottage · Hardware shop owner · High Street



Colin can find a particular brass washer in the dark. His shop is incomprehensible to everybody else. He keeps a stool by the counter because half his customers come for a sit-down.

- **Recognise him by** pencil drawings on brown tags and prices crossed out in favour of small favours.
- **Optional job:** Repair the revolving parts cabinet. One drawer, labelled “USUAL PLACE”, opens to reveal the missing spanner.
- **Payoff:** The handle is stamped B.T. Colin has been storing Brenda’s own tools for her.

{"source":"archive/docs/CHARACTERS.md","links":["high-street"]}

## David “Dave” Pritchard [dave]

character • established • unverified

David “Dave” Pritchard · 31 · Campsite



A traveller who calls his dad’s old spanner “the good one”. Dave puts an impressive amount of effort into avoiding unnecessary effort. Let him be quietly competent. When a repair gets awkward, his attention sharpens and the jokes stop for a moment.

- **Voice:** Short, practical, understated. A half-finished thought can do the job.
- **Private detail:** His dad’s biscuit tin has screws sorted by size. Dave has added a fourth compartment marked “probably important”.
- **Arc:** He first fixes a pump for his own tea. Eventually he fixes things because he knows who needs them. Give the player a chance to feel that shift before the parish offers him a job.

{"source":"archive/docs/CHARACTERS.md","links":["campsite"]}

## Derek Sidebottom [derek-sidebottom]

character • proposed • unverified

Derek Sidebottom · Postman · Village Green and High Street



Derek is preparing a formal case against a duck. His evidence includes a map, an empty sandwich tin and a drawing of Nigel which is frankly rather good.

- **Recognise him by** delivery times in red pencil, down to the minute.
- **Optional job:** Fix the latch on the lunch compartment of his bicycle pannier. Roll the wheel and watch the tin slide towards a split in the lining.
- **Payoff:** Three flattened sandwiches sit in the false bottom. Dave looks at Nigel. “I’ll have a word with him.” Keep this discovery separate from the time mystery.

{"source":"archive/docs/CHARACTERS.md","links":["village-green","high-street"]}

## Elsie Wainwright [elsie-wainwright]

character • proposed • unverified

Elsie Wainwright · Volunteer stationmaster · Railway Station



Elsie keeps the closed station ready for the return of passenger services. She sets the waiting-room fire every winter for walkers who miss the last bus.

- **Recognise her by** immaculate chalk lettering and the phrase “subject to confirmation”.
- **Optional job:** Free the rollers on the destination board. One blind has been turned inside out and used as a shopping list.
- **Story boundary:** The main station announcement and Arthur’s parcel remain accessible independently. The extra destination and caller identity are undecided. No functioning railway is required.

{"source":"archive/docs/CHARACTERS.md","links":["railway-station"]}

## Graham Pickles [graham-pickles]

character • proposed • unverified

Graham Pickles · Allotment holder · Allotments



Graham has logged the circumference of a marrow every morning since June. The last column in his ledger records whether anybody stopped to admire it.

- **Recognise him by** ruler marks on everything and entries such as “14¾ inches. Mild interest from dog.”
- **Optional job:** Redirect the sprinkler around the prize bed. The flowers on the neighbouring plot lift their heads.
- **Payoff:** A thank-you card from Mabel reveals he has watered her plot every day since her knee operation.

{"source":"archive/docs/CHARACTERS.md","links":["allotments"]}

## Mabel Finch [mabel-finch]

character • proposed • unverified

Mabel Finch · Retired librarian · Allotments and Woodland



Mabel gives her ceramic frogs accession numbers. Three appear to be missing. A lending card tucked into a seed catalogue records a borrower for each one.

- **Recognise her by** date stamps and precise descriptions of damage.
- **Optional job:** Restore the little lending cupboard by the woodland path. One frog is holding the door open.
- **Payoff:** A borrower has written “Renew, please. He’s settled in.” Let the frog stay.

{"source":"archive/docs/CHARACTERS.md","links":["allotments","woodland"]}

## Nigel [nigel]

character • established • unverified

Nigel · Mallard · Village Green



Nigel expects competent service. When he gets it, he carries on drinking. Play his reactions a fraction later than expected. Give him ordinary duck priorities even when Dave is making grand discoveries.

- **First appearance:** Only after the first successful pump operation in gameplay. His independent main-menu appearance is fine.
- **Running joke:** Derek considers him a suspect. Never require feeding or chasing Nigel to progress.
- **Later possibilities:** Following Dave, a tiny hi-vis vest and an inconvenient attachment to a particular chair. Keep these optional.

{"source":"archive/docs/CHARACTERS.md","links":["village-green"]}

## Patricia Crumb [patricia-crumb]

character • proposed • unverified

Patricia Crumb · Baker · High Street



A fierce judge of sponge who quietly opens an hour early on Thursdays. A tray of small loaves goes out before the till opens. Her customers settle up when they can.

- **Recognise her by** greaseproof paper folded into neat triangles and verdicts of five words or fewer.
- **Optional job:** Realign the door of the proving cupboard. A floury handprint reveals how she used to hold it shut.
- **Payoff:** Find Arthur’s competition card. “Bit heavy. Bring two forks.” A jam tart is a possible later reward.

{"source":"archive/docs/CHARACTERS.md","links":["high-street"]}

## Allotments [allotments]

location • working • unverified

Greenhouse, sheds and an outsized prize marrow

A deckchair faces the marrow. Someone has been taking shifts.

Restored irrigation makes a neglected plot bloom.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[90,3,67]}

## Campsite [campsite]

location • working • unverified

Cream and seafoam campervan, striped deckchair, little reception hut

A sign says “Ring for assistance”. The bell is in a box marked “For repair”.

Make tea, use the workbench and listen to the restored radio.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[-58,4,76]}

## High Street [high-street]

location • working • unverified

Bakery, hardware shop, pub and a red telephone box

Two paper bags hang on the bakery door. One is labelled “Arthur. No raisins this time.”

Pick up a jam tart and answer an unexpected call.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[74,1,-6]}

## Hilltop Observatory [observatory]

location • working • unverified

Silver dome, aerial, allotment tools and an extraordinary machine

A second chair is still angled towards the view.

See the changes Dave has made across the valley and finish the story.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[6,25,-157]}

## Old Mill [old-mill]

location • working • unverified

Wheel, leat, footbridge and willow shade

Two mugs stand by the wheel. One contains screws.

Restart the wheel and open a riverside shortcut.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[-96,-3,-12]}

## Railway Station [railway-station]

location • working • unverified

Modest brick platform, signal box, luggage and timetable

A parcel for the observatory has been waiting for collection.

Restore the station announcement and hear the missing destination.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[103,7,-91]}

## Village Green [village-green]

location • working • unverified

Pump, trough, pond, clock tower, parish board and village hall

A fête volunteer has set out chairs for the committee. One faces away.

Nigel drinks here. The clock will eventually carry across the valley.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[0,0,0]}

## Woodland [woodland]

location • working • unverified

Oak canopy, treehouse, footpath posts and Arthur’s workshop

A boot scraper has been fitted on the inside of the shed.

Follow the inventor’s work from household repairs to the hilltop experiment.

{"source":"archive/docs/WORLD_BIBLE.md","links":[],"anchorXYZ":[-97,10,-91]}

## Water for tea [pump]

puzzle • established • done

Inspect, dust, tighten and test the pump. Water reaches the trough and Nigel drinks. Keep his lower trough clear.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch1","village-green","nigel"],"requires":[]}

## Breakfast set aside [bakery]

puzzle • proposed • unverified

Restore the oven heat and discover whose breakfast is waiting.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch2","high-street"],"requires":[]}

## The fête photograph [clock]

puzzle • proposed • unverified

Align the mechanism using a photo. Leave another stopped clock accessible.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch2","village-green"],"requires":[]}

## Bring the clocks together [finale]

puzzle • proposed • unverified

Restore linkage, tune signal and align clocks. Allow retries and confirm the final action. Exact solution open.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch5","workshop","observatory"],"requires":["workshop"]}

## The neglected plot [irrigation]

puzzle • proposed • unverified

Restore irrigation and see the plot bloom. Optional design idea.

{"source":"archive/docs/WORLD_BIBLE.md","links":["allotments"],"requires":[]}

## Mill cable [mill]

puzzle • proposed • unverified

Repair the wheel to reveal an old cable route and a shortcut.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch3","old-mill"],"requires":[]}

## A voice on the line [phone]

puzzle • proposed • unverified

Restore the line. With the clock signal restored the box rings. Retry on approach.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch2","clock","high-street"],"requires":["clock"]}

## Missing destination [station]

puzzle • proposed • unverified

Restore an announcement and compare it to the timetable. The parcel points to Arthur.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch3","railway-station","arthur"],"requires":[]}

## The first mug [tea]

puzzle • proposed • unverified

Fill a carrier from the spout, make tea at the van and hear the delayed radio request.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch1","campsite","pump"],"requires":["pump"]}

## Two cups of tea [workshop]

puzzle • proposed • unverified

Match familiar equipment to the plans and discover the hilltop sequence.

{"source":"archive/docs/STORY_BIBLE.md","links":["ch4","woodland","arthur"],"requires":[]}

## 1 · Reception window — Brenda’s notice [detail-1]

idea • proposed • unverified

A very straight notice sits behind glass. The word *temporarily* has been underlined twice. A little blue arrow points down the lane.

> **WATER**  
> The campsite tap is temporarily out of order.  
> Please use the pump on the green.  
> Please bring your own container.  
> B. Tuppence, Parish Council

A footnote in the same handwriting curls around the bottom edge.

> If you haven’t got one, mine’s round the back.

Place a spare enamel jug under the window. It can be scenery for the first pass. Dave can still use his own carrier. Keep the unsigned arrivals sheet separate so we can change the explanation for Dave’s escape later.

{"source":"archive/docs/CHARACTERS.md","links":["brenda-tuppence","campsite"]}

## 2 · Village green — Colin’s repair tag [detail-2]

idea • proposed • unverified

Tie a buff paper tag to the neck of the pump, clear of the bolt and cleaning target. A pencil sketch shows a spanner. Let the reverse be readable through inspection.

> Brenda — the handle’s loose again. Left you the right spanner in the usual place.  
> Colin

Below, in Brenda’s tidy blue capitals:

> COLIN. YOU ARE THE ONLY PERSON WHO KNOWS WHERE THAT IS.

Dave already has his own spanner. This is a local joke. If players go hunting for a missing tool, move the tag to the noticeboard and reveal the exchange after the repair.

{"source":"archive/docs/CHARACTERS.md","links":["colin-pottage","pump"]}

## 3 · Back at the van — A second cup [detail-3]

idea • proposed • unverified

The proposed radio fragment about the pump remains the opening’s final spoken beat. On the shelf above the radio, put two enamel mugs, one wedged inside the other to stop them rattling. Dave uses one. Leave the other alone.

At the end of the game, after reading the caretaker offer, he takes down both. Cut before we see who the second is for.

**Playtest question:** Who do you think Brenda is? If a player says “the woman who lent me her jug”, they’ve met her.

{"source":"archive/docs/CHARACTERS.md","links":["dave","campsite"]}

## English Oak Hero [hero]

asset • working • paused

Original GLB reported by Simon. Verify locally.

{"source":"archive/SESSION.md","links":["trees"],"artPath":"Environment/Trees/English_Oak_Hero/english_oak_hero.glb"}

## English Oak Thin [thin]

asset • working • paused

Original GLB reported by Simon. Verify locally.

{"source":"archive/SESSION.md","links":["trees"],"artPath":"Environment/Trees/English_Oak_Thin/english_oak_thin.glb"}

## camp_chair [asset-camp-chair]

asset • historical • unverified

`camp_chair` — striped deckchair with seat and foot markers for a future seated pose.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## camp_props [asset-camp-props]

asset • historical • unverified

`camp_props` — jug, unsigned arrivals sheet, tent, bedroll, picnic blanket and spare peg tin.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## camp_reception [asset-camp-reception]

asset • historical • unverified

`camp_reception` — timber hut, stable door, counter, bell and arrow notice. Keep text editable.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Cottage kit · 03 [asset-cottage-kit-03]

asset • historical • unverified

**Cottage kit · 03** — low stone shell, two-storey gable and limewashed shell. Interchangeable doors, window boxes, chimneys, porch, pantiles, slate and thatch.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Dave V3 [asset-dave-v3]

asset • historical • unverified

**Dave V3** — retain V2 as fallback. Review hair, silhouette, joints, tool sockets and finger poses separately. Test idle, walk, run and jump.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Distant districts [asset-distant-districts]

asset • historical • unverified

**Distant districts** — greenhouse, sheds, mill wheel, footbridge, workshop, station canopy and observatory. Confirm their layouts before detailed production.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## fence_hazel [asset-fence-hazel]

asset • historical • unverified

`fence_hazel` — woven allotment hurdle.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## fence_picket [asset-fence-picket]

asset • historical • unverified

`fence_picket` — cottage pickets with slightly varied tops.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## fence_rail [asset-fence-rail]

asset • historical • unverified

`fence_rail` — rough timber three-rail section.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## fern_bracken [asset-fern-bracken]

asset • historical • unverified

`fern_bracken` — shaded clumps.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## flower_bluebell [asset-flower-bluebell]

asset • historical • unverified

`flower_bluebell` — woodland drifts.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## flower_buttercup [asset-flower-buttercup]

asset • historical • unverified

`flower_buttercup` — yellow meadow scatter.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## flower_daisy [asset-flower-daisy]

asset • historical • unverified

`flower_daisy` — small pale clusters at camp and green.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## flower_foxglove [asset-flower-foxglove]

asset • historical • unverified

`flower_foxglove` — upright verge accents away from the repair view.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## gate_cottage [asset-gate-cottage]

asset • historical • unverified

`gate_cottage` — teal planks and ring latch.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## gate_farm [asset-gate-farm]

asset • historical • unverified

`gate_farm` — five bars and diagonal braces.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## gate_footpath [asset-gate-footpath]

asset • historical • unverified

`gate_footpath` — low oak gate at reception.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## gate_iron [asset-gate-iron]

asset • historical • unverified

`gate_iron` — green ironwork with a simplified collider.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## grass_meadow [asset-grass-meadow]

asset • historical • unverified

`grass_meadow` — low and tall tufts, slight colour variation.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## green_clock [asset-green-clock]

asset • historical • unverified

`green_clock` — tower silhouette, editable face and independent hands. Stopped time 3:17.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## green_furniture [asset-green-furniture]

asset • historical • unverified

`green_furniture` — parish board, bench and editable repair tag. Leave Nigel’s path open.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## green_pad [asset-green-pad]

asset • historical • unverified

`green_pad` — worn gravel oval, scattered setts and two edge variants.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## green_pond [asset-green-pond]

asset • historical • unverified

`green_pond` — bank, shallow edge, water surface, reeds and clear player return route.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## hedge_box [asset-hedge-box]

asset • historical • unverified

`hedge_box` — trimmed straight run with compatible ends.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## hedge_hawthorn [asset-hedge-hawthorn]

asset • historical • unverified

`hedge_hawthorn` — informal flowering lane edge.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## High Street · 04 [asset-high-street-04]

asset • historical • unverified

**High Street · 04** — bakery, ironmonger, post office and pub façades. Build the phone box with separate door, handset and dial. Proofread editable signage.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## hill_dome_proxy [asset-hill-dome-proxy]

asset • historical • unverified

`hill_dome_proxy` — distinctive pale dome for the distant ridge sightline.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## lane_surface [asset-lane-surface]

asset • historical • unverified

`lane_surface` — compacted gravel, worn centre, quieter verges and bend transitions.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## nigel_v2 [asset-nigel-v2]

asset • historical • unverified

`nigel_v2` · Plate 01 · Hero wildlife

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## post_limestone [asset-post-limestone]

asset • historical • unverified

`post_limestone` — capped pier with hinge sockets.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## pump_body [asset-pump-body]

asset • historical • unverified

`pump_body` — green casting, spout and brass bands. Preserve the existing outlet marker.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## pump_trough [asset-pump-trough]

asset • historical • unverified

`pump_trough` — hollow limestone rim, water plane and duck access. Test splash and fill positions.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## pump_working_parts [asset-pump-working-parts]

asset • historical • unverified

`pump_working_parts` — separate bolt, pivot, lever, wooden grip, grime and removable web patches.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## reeds_bulrush [asset-reeds-bulrush]

asset • historical • unverified

`reeds_bulrush` — pond and mill edge groups.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Resident details · 03 [asset-resident-details-03]

asset • historical • unverified

**Resident details · 03** — ceramic frogs, blue watering can, roses and vegetable bed.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Shop props · 04 [asset-shop-props-04]

asset • historical • unverified

**Shop props · 04** — striped awning, two paper bags, loaves, brush, watering cans, post bike, panniers, pub bench and drake sign.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## shrub_dog_rose [asset-shrub-dog-rose]

asset • historical • unverified

`shrub_dog_rose` — garden and wall accent.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## stile_timber [asset-stile-timber]

asset • historical • unverified

`stile_timber` — steps and handpost. Keep an alternative walkable path.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## Tools [asset-tools]

asset • historical • unverified

**Tools** — spanner, duster, tape and digestive. Match hand and first-person offsets independently. Verify the handle stays in the palm through movement.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## tree_apple_blossom [asset-tree-apple-blossom]

asset • historical • unverified

`tree_apple_blossom` — leaning form for gardens and allotments.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## tree_birch [asset-tree-birch]

asset • historical • unverified

`tree_birch` — slender pale trunks on woodland edges.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## tree_oak_a [asset-tree-oak-a]

asset • historical • unverified

`tree_oak_a` · Plate 05, top left · First canopy study

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## tree_willow_pollard [asset-tree-willow-pollard]

asset • historical • unverified

`tree_willow_pollard` — knuckled crown beside pond and mill.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## van_exterior [asset-van-exterior]

asset • historical • unverified

`van_exterior` — seafoam and cream body, wheels, roof rack, mirrors and clear step. Separate sliding door and test headroom with Dave.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## van_interior [asset-van-interior]

asset • historical • unverified

`van_interior` — birch cupboards, workbench, gingham curtains, sleeping area and trophy shelf. Block out reach and camera clearance first.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## van_radio [asset-van-radio]

asset • historical • unverified

`van_radio` — vintage case, dial and switches. Allow an inactive and working state.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## van_tea_set [asset-van-tea-set]

asset • historical • unverified

`van_tea_set` — empty kettle, separate lid, carrier and two enamel mugs. Align handle pivots and hand grips.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## wall_stone_corner [asset-wall-stone-corner]

asset • historical • unverified

`wall_stone_corner` — right-angle return with two snap points.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## wall_stone_slope [asset-wall-stone-slope]

asset • historical • unverified

`wall_stone_slope` — stepped course and upright caps. Fit to measured terrain.

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}

## wall_stone_straight_a [asset-wall-stone-straight-a]

asset • historical • unverified

`wall_stone_straight_a` · Plate 06, top left · First boundary module

{"source":"archive/docs/ASSET_LIBRARY.md","links":[]}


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


## Original design sources • historical

# Dave: Last Human | World bible

**Muddlecombe, Somerset · Stage 2.1 · v1.0**  
Creative direction for design, art and level building. See [the route plan](WORLD_MAP.md) and [the story bible](STORY_BIBLE.md) for spoiler-sensitive details.

> WELCOME TO MUDDLECOMBE  
> Please drive carefully. Several ducks.  
> *One duck.* — correction in blue biro

## The village

Muddlecombe has about 347 residents. This morning Dave can find precisely none of them. He came for a cheap pitch and a quiet night. He got both.

A winding lane leads from a small campsite to an old market green. From the green you can hear a stream to the west and see the shops to the east. Above the roofs, a silver observatory dome catches the sun. It should take a while for the player to wonder why a parish of this size needs one.

The valley is fictional. Build it from the small things people do in a place they expect to inhabit for years. A short person has bolted a step to the noticeboard. A taller person has written to complain about it. Both have signed up for the same shift on the tea urn.

## Approved cast

| Character | What the player sees | How to direct them |
|---|---|---|
| David “Dave” Pritchard, 31 | Long tousled hair, ginger beard, faded sunset hoodie, patched cords, festival bands and worn trainers | A capable traveller with a profound respect for sitting down. His dad taught him repairs. He notices practical details first. Let his hands reveal competence before his words admit it. |
| Nigel | A round mallard with a green head, chestnut bib and an air of entitlement | He wants the water, the shade and the best seat. Give him time to consider Dave before carrying on. The hi-vis vest and following behaviour are later rewards. |
| Professor Arthur Pemberton, 74 | Retired experimental physicist, gardener, three-time runner-up in the village Victoria sponge competition | Write his work notes with precision and his household reminders with affection. The player meets him through what he leaves unfinished. |

## Eight districts

These are the approved places. Individual prop stories, access routes and later rewards are proposals for playtesting.

| District | Identity and landmark | An absence the player can see | Reason to return |
|---|---|---|---|
| Campsite | Cream and seafoam campervan, striped deckchair, little reception hut | A sign says “Ring for assistance”. The bell is in a box marked “For repair”. | Make tea, use the workbench and listen to the restored radio. |
| Village Green | Pump, trough, pond, clock tower, parish board and village hall | A fête volunteer has set out chairs for the committee. One faces away. | Nigel drinks here. The clock will eventually carry across the valley. |
| High Street | Bakery, hardware shop, pub and a red telephone box | Two paper bags hang on the bakery door. One is labelled “Arthur. No raisins this time.” | Pick up a jam tart and answer an unexpected call. |
| Allotments | Greenhouse, sheds and an outsized prize marrow | A deckchair faces the marrow. Someone has been taking shifts. | Restored irrigation makes a neglected plot bloom. |
| Old Mill | Wheel, leat, footbridge and willow shade | Two mugs stand by the wheel. One contains screws. | Restart the wheel and open a riverside shortcut. |
| Woodland | Oak canopy, treehouse, footpath posts and Arthur’s workshop | A boot scraper has been fitted on the inside of the shed. | Follow the inventor’s work from household repairs to the hilltop experiment. |
| Railway Station | Modest brick platform, signal box, luggage and timetable | A parcel for the observatory has been waiting for collection. | Restore the station announcement and hear the missing destination. |
| Hilltop Observatory | Silver dome, aerial, allotment tools and an extraordinary machine | A second chair is still angled towards the view. | See the changes Dave has made across the valley and finish the story. |

## Rules for art and sound

- **From a distance**, identify a place by one strong shape. Use the dome, clock, waterwheel and station canopy to orient the player. Keep sightlines clear from junctions.
- **At walking distance**, use honey-coloured stone, red clay tiles, hedges, wonky gates, damp moss and uneven verges. Reserve strong colours for points of interest. Leave quiet stretches between jokes.
- **At arm’s length**, give objects rounded edges, thumb marks, worn contact points and hand-painted repairs. Keep working parts distinct from decoration. A loose bolt must read clearly in first person.
- **In the light**, aim for a warm miniature set with soft distance haze. Keep shade readable. Dave’s hoodie and hair set the material target. Retain his relaxed silhouette from behind.
- **In the soundscape**, begin with birds, breeze and running water. Give repaired places recognisable sounds. A player standing at the van should eventually be able to hear the village clock again. Provide visible equivalents for essential sound clues.

## How to write a repair

1. Show who needed the thing and why. Let the fault be legible before the prompt appears.
2. Give the player a physical verb. Vary the action between jobs. The next landmark should teach something beyond dusting and tightening.
3. Let the player test the result. Something outside the mechanism must respond.
4. Leave a lasting change visible on a later walk. A voice line or completion banner alone cannot carry the reward.

The pump is the reference example. Dust reveals the bolt, the spanner corrects the handle, water fills the trough and Nigel helps himself. Dave’s part in it ends with “You’re welcome.”

## Continuity for Codex

Use third-person exploration and first-person repairs. Preserve contextual left-click, tool choices, interruption and resumption. Comfort is restorative and optional. No combat, lethal attrition, timed failure or compulsory chores. No villainous wildlife. The village feels recently occupied. Older neglect predates the disappearance.

Keep the existing greybox playable. These documents describe design intent and confer no permission to start a new phase. Consult PROGRESS.md for what exists. The first build covers only the campsite, lane and green. Reserve spaces for later districts with views and signposts.


# Dave: Last Human | Story bible

**Stage 2.1 · v1.0 · Internal spoilers through the ending**  
Read with [WORLD_BIBLE.md](WORLD_BIBLE.md) and [WORLD_MAP.md](WORLD_MAP.md). Keep the explanation out of menus, store copy and early objective labels.

## The answer we know

At **3:17 am**, Professor Arthur Pemberton tested a device meant to slow time over a small area. The people of Muddlecombe slipped into a neighbouring moment. Dave slept through the incident in his campervan. The animals stayed. For the missing villagers barely a moment passes while Dave spends days looking for them.

The title expresses Dave’s best guess. We have established what happened locally. Leave the fate of the wider world unconfirmed.

Arthur lost his wife several years ago. He wanted more ordinary time with the people still around him. He did not intend to bring anyone back from the dead. Dave arrived hoping to stay one night. By the end he has quietly made himself part of a community whose members he has yet to meet.

**Approved direction:** the accident, five-chapter arc, Arthur’s motive, restoration of the villagers, parish offer and theme of belonging. Scene details, puzzle solutions and connections below are working proposals unless already established in gameplay.

## Working rules for the mystery

- **Why Dave?** Proposed answer — Arthur calibrated his machine against occupied residential addresses. Dave arrived after reception closed. His name is absent from the overnight list. The absurdity is that parish paperwork saved him. Seed a blank arrivals sheet and a map of occupied addresses. Keep the mechanism undecided until we settle how visitors, night workers and other campers were counted.
- **Why repairs matter:** propose that Arthur borrowed the parish clock signal, old telephone wiring and station relay to synchronise his equipment. Restoring those connections lets fragments cross over. The pump is an ordinary pump. Its consequence is Nigel.
- **Why no rush?** Nobody is ageing in the neighbouring moment. Give the first clear reassurance through a caller who thinks the line dropped for a second. Never make an optional task cost someone their rescue.
- **What happens to objects?** Ordinary belongings and buildings remain. Keep the telephone and radio as the first credible contact. Avoid ghost figures, ominous silhouettes and jump scares.
- **What changes on return?** Dave’s work stays done. The restoration brings people into the repaired village. It cannot reset the world to the start of the game.

## Chapter 1 — Bit Quiet, Isn’t It?

**Question:** Where’s everyone gone?  
**Dave wants:** enough water for a mug of tea.

Wake inside the van. Give the player control straight away. The kettle is empty and the radio produces static. A campsite tap has a handwritten direction to the green. Reception is empty. Dave’s unsigned arrival slip sits under a stone. Through the gate, the clock tower and green identify the way forward.

> Dave, on seeing the empty pitch opposite — “Probably a car boot sale.”

Let the player discover the stopped reception clock or the tower first. Both read 3:17. One clock is an inconvenience. The second is a clue. Do not announce the connection in the HUD.

At the green, preserve the working inspection, dusting, tightening and pump test. Let the trough fill. Wait for Dave’s existing observation to end. Nigel arrives, drinks, and takes his time answering “Don’t suppose you’ve seen anyone?” Keep the pause before “Right.”

**Proposed first return:** Dave fills a camping water carrier from the spout, away from the duck’s bath. Back at the van he makes tea. Completing the job unlocks the existing vintage radio reward. A brief burst of local reception cuts through the static.

> “…and if anyone’s passing the green, would they mind having a look at the pump?”

Let Dave look through the window at the working pump. End the slice there. The player has a reason to investigate the sender. Replaying the transmission is optional and never grants the reward twice.

## Chapter 2 — Someone Ought to Fix That

**Question:** Who keeps asking for jobs to be done?  
**Dave wants:** a working phone and someone to answer it.

A parish board lists overdue jobs in different handwriting. Offer the bakery and telephone box in either order. At the bakery, restore heat and learn whose breakfast was set aside. At the clock, align the mechanism using a photograph of the last fête. Let the minute hand move again while untouched clocks elsewhere still read 3:17.

Once the phone line and clock signal are restored, the box rings when Dave approaches. If he walks past, let it ring on his next visit.

> Caller — “Hello? Can you hear me?”  
> *The line cuts out.*  
> Dave — “Well, that’s inconvenient.”

This is the first live voice. Hold the question of who it belongs to.

## Chapter 3 — Something’s a Bit Off

**Question:** Are the missing people still here?  
**Dave wants:** to keep the connection open.

The player can follow the mill path or investigate the station. Repairing the mill reveals an old cable route. The station announcement names a destination absent from the timetable. A parcel label and a handwritten inspection tag independently point to A. Pemberton. Nigel pauses at the uphill path when it is in view.

A second connection survives long enough for the caller to ask why Dave is making such a fuss about a one-second interruption. Give this exchange both subtitles and a replay location. The villagers are alive. The mystery changes from finding them to reaching them.

## Chapter 4 — The Man in the Shed

**Question:** What was Arthur trying to save?  
**Dave wants:** instructions for reaching the observatory.

In the woodland workshop, the player matches familiar parish equipment with Arthur’s hand-drawn plans. Leave a teacup ring on the page that matters. A stack of notebooks records ambitious attempts to lengthen a moment. The first experiment was timed against how long it took two cups of tea to go cold.

> Arthur’s notebook — “We used to sit out till the first star. I can remember where we put the chairs. Can’t for the life of me remember what we talked about.”

Give the player quiet time here. No automatic Dave quip. A final diagram supplies the sequence for the hilltop controls. Collecting every journal is optional.

## Chapter 5 — About Time

**Question:** Once Dave has fixed everything, where will he go?  
**Dave wants:** to put everyone back.

At the observatory, restore a mechanical linkage, tune a familiar signal and bring the two clock readings together. Use physical, repeatable actions. An incorrect alignment gives feedback and leaves earlier steps intact. Offer a clear confirmation before the final activation.

Begin the return with a small sound from below. A shop door opens. A station announcement finishes. Somebody complains about the state of the traffic, though the road is empty. Use a few distant figures, lights, moving doors and voices to suggest a village waking up. Avoid a crowd simulation.

> Dave — “Well. That’s that, then.”

Cut to the following morning so the parish has time to investigate. Dave packs up. Nigel sits on the folded chair. A note is tucked under the windscreen wiper.

> Dear Dave,  
> We understand you may be responsible for some of the recent improvements around the village.  
> Would you be interested in the position of village caretaker?  
> Accommodation available.  
> Tea provided.  
> Yours sincerely,  
> Muddlecombe Parish Council

> Dave — “Tea provided.”  
> *He looks at Nigel.*  
> “Could be worse.”

Hold on the kettle going on. Credits. Leave acceptance implicit. Post-credits free exploration is a candidate for later planning.

## Continuity and implementation

| Reveal | Earliest point | Recovery if missed |
|---|---|---|
| Clocks stopped together | Chapter 1, second clock | Keep the reception clock accessible after the tower restarts. |
| Someone asked for the repair | First return to van | Replay the radio fragment. |
| A live person answers | Chapter 2, telephone | Ring again until answered. |
| Almost no time has passed | Chapter 3, second contact | Replay through the radio with subtitles. |
| Arthur’s motive | Chapter 4, workshop | Leave the notebook open and available. |
| The offer | Chapter 5, morning after | Let the player dismiss the letter at their own pace. |

Keep repair completion, first operation, encounter, clue discovery and reward separate. Do not tie key progression to a subtitle finishing or require the player to face Nigel. When saves arrive, store stable IDs and restore durable changes without replaying one-off beats. Existing identifiers take precedence over any design shorthand.

**Still open:** precise cause of Dave’s exemption, geography beyond the valley, caller identity, the final machine puzzle and post-credits scope. The opening can be built without committing to those answers.


# Dave: Last Human | The people of Muddlecombe

**Stage 2.2 · Creative draft for Simon · Contains story spoilers**

Dave, Nigel and Arthur are established. The eight additional residents, their names, the prop text and the optional stories below are proposals. Nothing here changes the existing build. Read alongside [WORLD_BIBLE.md](WORLD_BIBLE.md), [STORY_BIBLE.md](STORY_BIBLE.md) and [WORLD_MAP.md](WORLD_MAP.md).

## First walk | Somebody’s already put the kettle on

Three optional details connect campsite reception, the green and the van. Let the player get to the pump without reading any of them. Keep the existing water repair, Nigel’s arrival and Dave’s timing intact.

### 1 · Reception window — Brenda’s notice

A very straight notice sits behind glass. The word *temporarily* has been underlined twice. A little blue arrow points down the lane.

> **WATER**  
> The campsite tap is temporarily out of order.  
> Please use the pump on the green.  
> Please bring your own container.  
> B. Tuppence, Parish Council

A footnote in the same handwriting curls around the bottom edge.

> If you haven’t got one, mine’s round the back.

Place a spare enamel jug under the window. It can be scenery for the first pass. Dave can still use his own carrier. Keep the unsigned arrivals sheet separate so we can change the explanation for Dave’s escape later.

### 2 · Village green — Colin’s repair tag

Tie a buff paper tag to the neck of the pump, clear of the bolt and cleaning target. A pencil sketch shows a spanner. Let the reverse be readable through inspection.

> Brenda — the handle’s loose again. Left you the right spanner in the usual place.  
> Colin

Below, in Brenda’s tidy blue capitals:

> COLIN. YOU ARE THE ONLY PERSON WHO KNOWS WHERE THAT IS.

Dave already has his own spanner. This is a local joke. If players go hunting for a missing tool, move the tag to the noticeboard and reveal the exchange after the repair.

### 3 · Back at the van — A second cup

The proposed radio fragment about the pump remains the opening’s final spoken beat. On the shelf above the radio, put two enamel mugs, one wedged inside the other to stop them rattling. Dave uses one. Leave the other alone.

At the end of the game, after reading the caretaker offer, he takes down both. Cut before we see who the second is for.

**Playtest question:** Who do you think Brenda is? If a player says “the woman who lent me her jug”, they’ve met her.

## People already in the story

### David “Dave” Pritchard · 31 · Campsite

A traveller who calls his dad’s old spanner “the good one”. Dave puts an impressive amount of effort into avoiding unnecessary effort. Let him be quietly competent. When a repair gets awkward, his attention sharpens and the jokes stop for a moment.

- **Voice:** Short, practical, understated. A half-finished thought can do the job.
- **Private detail:** His dad’s biscuit tin has screws sorted by size. Dave has added a fourth compartment marked “probably important”.
- **Arc:** He first fixes a pump for his own tea. Eventually he fixes things because he knows who needs them. Give the player a chance to feel that shift before the parish offers him a job.

### Nigel · Mallard · Village Green

Nigel expects competent service. When he gets it, he carries on drinking. Play his reactions a fraction later than expected. Give him ordinary duck priorities even when Dave is making grand discoveries.

- **First appearance:** Only after the first successful pump operation in gameplay. His independent main-menu appearance is fine.
- **Running joke:** Derek considers him a suspect. Never require feeding or chasing Nigel to progress.
- **Later possibilities:** Following Dave, a tiny hi-vis vest and an inconvenient attachment to a particular chair. Keep these optional.

### Professor Arthur Pemberton · 74 · Woodland and Observatory

Retired experimental physicist, gardener and three-time runner-up in the Victoria sponge competition. His diagrams have exact measurements and his recipes have none. He still bakes every year because Patricia insists he bring the cake round afterwards.

- **Voice:** Courteous precision. He writes down ordinary things for fear of forgetting them.
- **First trace:** A bakery bag labelled “Arthur. No raisins this time.” Save the full significance of his name for later.
- **Private detail:** In the workshop, a tea ring on a calibration sheet matches the base of an ordinary enamel mug. Leave room for the notebook passage about his wife.
- **Boundary:** Arthur wanted more time with people still here. Keep the accident unintentional and the workshop scene quiet.

## Proposed residents

### Brenda Tuppence · Parish council chair · Village Green

Her notices sound officious because she has spent decades trying to anticipate every possible question. She keeps spare coats, spectacles and reading glasses in a cupboard labelled “Unforeseen”.

- **Recognise her by** a blue biro, straight margins and generous handwritten exceptions.
- **Optional job:** Refit the noticeboard’s lower hinge. Behind it is a second row of notices at a child’s eye level.
- **Payoff:** One reads “FOUND. One conker. Describe to claim.” Her handwriting returns on the caretaker offer. Leave the radio caller unidentified.

### Colin Pottage · Hardware shop owner · High Street

Colin can find a particular brass washer in the dark. His shop is incomprehensible to everybody else. He keeps a stool by the counter because half his customers come for a sit-down.

- **Recognise him by** pencil drawings on brown tags and prices crossed out in favour of small favours.
- **Optional job:** Repair the revolving parts cabinet. One drawer, labelled “USUAL PLACE”, opens to reveal the missing spanner.
- **Payoff:** The handle is stamped B.T. Colin has been storing Brenda’s own tools for her.

### Patricia Crumb · Baker · High Street

A fierce judge of sponge who quietly opens an hour early on Thursdays. A tray of small loaves goes out before the till opens. Her customers settle up when they can.

- **Recognise her by** greaseproof paper folded into neat triangles and verdicts of five words or fewer.
- **Optional job:** Realign the door of the proving cupboard. A floury handprint reveals how she used to hold it shut.
- **Payoff:** Find Arthur’s competition card. “Bit heavy. Bring two forks.” A jam tart is a possible later reward.

### Derek Sidebottom · Postman · Village Green and High Street

Derek is preparing a formal case against a duck. His evidence includes a map, an empty sandwich tin and a drawing of Nigel which is frankly rather good.

- **Recognise him by** delivery times in red pencil, down to the minute.
- **Optional job:** Fix the latch on the lunch compartment of his bicycle pannier. Roll the wheel and watch the tin slide towards a split in the lining.
- **Payoff:** Three flattened sandwiches sit in the false bottom. Dave looks at Nigel. “I’ll have a word with him.” Keep this discovery separate from the time mystery.

### Graham Pickles · Allotment holder · Allotments

Graham has logged the circumference of a marrow every morning since June. The last column in his ledger records whether anybody stopped to admire it.

- **Recognise him by** ruler marks on everything and entries such as “14¾ inches. Mild interest from dog.”
- **Optional job:** Redirect the sprinkler around the prize bed. The flowers on the neighbouring plot lift their heads.
- **Payoff:** A thank-you card from Mabel reveals he has watered her plot every day since her knee operation.

### Mabel Finch · Retired librarian · Allotments and Woodland

Mabel gives her ceramic frogs accession numbers. Three appear to be missing. A lending card tucked into a seed catalogue records a borrower for each one.

- **Recognise her by** date stamps and precise descriptions of damage.
- **Optional job:** Restore the little lending cupboard by the woodland path. One frog is holding the door open.
- **Payoff:** A borrower has written “Renew, please. He’s settled in.” Let the frog stay.

### Barry Grubb · Publican · High Street

Barry has promised to fix the downstairs loo since 2007. The pub’s skittle alley, on the other hand, is maintained to a professional standard.

- **Recognise him by** promises written on the backs of beer mats.
- **Optional job:** Rehang the lavatory door and fit the vacant indicator. The cistern has worked perfectly all along.
- **Payoff:** The old indicator was jammed on “Engaged”. Dave gives it a second look. “Since 2007?”

### Elsie Wainwright · Volunteer stationmaster · Railway Station

Elsie keeps the closed station ready for the return of passenger services. She sets the waiting-room fire every winter for walkers who miss the last bus.

- **Recognise her by** immaculate chalk lettering and the phrase “subject to confirmation”.
- **Optional job:** Free the rollers on the destination board. One blind has been turned inside out and used as a shopping list.
- **Story boundary:** The main station announcement and Arthur’s parcel remain accessible independently. The extra destination and caller identity are undecided. No functioning railway is required.

## Writing and implementation notes

- Give a resident a recognisable habit before giving the player their biography. Repeat it somewhere unexpected.
- Let the physical result deliver the joke. When the sandwiches fall out, wait before Dave speaks.
- Keep optional jokes separate from mandatory mystery clues. No player should need to collect all the frogs to reach Arthur.
- Preserve 3:17 on stopped clocks. Times in Derek’s ledger describe earlier deliveries. Do not imply that anybody observed the incident from outside it.
- Keep one-off dialogue independent from repair rewards. Use existing inspection, subtitles and progression conventions. No new NPC system, quest tracker or human models are needed for these proposals.
- For the opening, budget only the reception notice and jug, the pump tag and the second mug. Test legibility, navigation and whether the spanner joke causes confusion before expanding the cast.

**Next creative decision:** choose which residents anchor the first playable walk. Then place their traces on the campsite-to-green route before commissioning detailed buildings.


# Muddlecombe | Level design 2.3

**Working layout B · Dave: Last Human · Internal design and Codex handoff**

![Valley plan](VALLEY_PLAN.png)

Use the [editable plan](VALLEY_PLAN.svg) for composition and [route coordinates](VALLEY_ROUTES.json) for placement. The earlier [visitor map](WORLD_MAP.md) supplies atmosphere. This plan retains its eight landmark anchors. The paths, site dimensions and buildings are proposals for testing. Read the existing world, story and character bibles before adding story content.

## Approved direction

- Walk continuously between outdoor locations without visible loading screens. Repairs can open shortcuts. Keep a walkable route to every required objective.
- Plan interiors for the van, pub, bakery, hardware shop, selected cottages, station, workshop and observatory. Use dressed windows elsewhere. Interior transitions may be separate.
- Start with the current warm morning. Later introduce a gentle day and night cycle, visible rewards such as repaired street lamps and no compulsory sleep. Time of day must never lock a story objective. Stopped story clocks still show 3:17 until repaired.
- Start on foot. Leave space to test a bicycle or another playful transport reward later. The railway is closed at the start. No vehicles, train simulation or driving controls are needed for the first route.

## Coordinates and scale

The plan covers a provisional 500 × 500 m envelope. The pump is the local origin. The map extends 250 m either side, 300 m north and 200 m south. Most action is concentrated in the centre. Reserve outer fields for vistas and optional future routes. Do not fill empty space to meet a size target.

All JSON triples are [X,Y,Z] in metres. East increases X, height increases Y and north decreases Z. In the SVG viewBox the map point is (540 + 2X, 725 + 2Z). The PNG doubles those values. Numbered markers and paths are plotted to scale. Scenery, bridge artwork, contour bands and building symbols are illustrative. Read Y from the data. Adjust grades smoothly between landmarks and flatten the ground under functional objects. Translate the complete route as one unit if needed.

| No. | District | Anchor [X,Y,Z] | First sight and later change |
|---|---|---|---|
| 1 | Campsite | Van door [−58,4,76] | A striped chair faces the green. The restored radio draws Dave back. |
| 2 | Village Green | Pump [0,0,0] | The tower appears above the hedge. Test the pump and let Nigel arrive. |
| 3 | High Street | Phone [74,1,−6] | A splash of red beyond the green. Restore the line and hear the first live voice. |
| 4 | Allotments | Greenhouse [90,3,67] | Glass catches the light through bean poles. Water returns to the beds. |
| 5 | Old Mill | Wheel [−96,−3,−12] | Follow the stream. Repair the crossing for a shorter trip home. |
| 6 | Woodland | Workshop [−97,10,−91] | A chimney beyond the oaks leads to Arthur’s notes. |
| 7 | Railway Station | Ticket office [103,7,−91] | The canopy frames the platform. Restore the announcement. |
| 8 | Observatory | Entrance [6,25,−157] | A silver dome marks north. Look back over changes across the valley. |

## Route network

Lengths are rounded 3D straight segments between waypoints. Measure again after smoothing corners and shaping terrain. Walking times depend on Dave’s actual speed.

| Walk | JSON routes in travel order | Length | Purpose |
|---|---|---:|---|
| First morning | opening | 111 m | Find water and learn the way home. |
| Eastern loop from the green | shops → gardens → opening from bend to pump | 312 m approx. | Shopfronts lead to productive gardens. |
| Western loop from the green | mill → woods → oak_path | 326 m | A riverside walk becomes a shaded climb. |
| Northern loop from the green | shops → station → ridge → oak_path | 508 m | Reconnect station and workshop clues in either direction. |
| Hill junction to dome | summit | 109 m | A switchback gives the player two views of the valley. |
| Mill to van | shortcut | 103 m | A repaired bridge roughly halves the 211 m trip via the green. |

The ridge includes the hill junction [0,11,−103]. The gardens route rejoins the opening bend. Connect these intermediate points explicitly. The mill bridge crosses a short mill channel south of the wheel. Keep the stream, trough and edge of the pond out of Nigel’s approach. Use a safe shallow bank or dry return path wherever a player can reach the water.

## The opening in five beats

| Point | Coordinates | What the player should notice |
|---|---|---|
| Van door | [−58,4,76] | Empty carrier, road and a view between hedges. Leave room to orbit Dave. |
| Reception | [−42,3,61] | Brenda’s blue arrow points at the lane. Offer the jug as a small kindness. Keep the arrivals sheet optional. |
| Bend | [−11,1,46] | The clock rises above the hedge. A glimpse of greenhouse glass suggests another walk. |
| Green gate | [−19,0,20] | Reveal the green and brass pump against pale stone. On the return, frame the van roof. |
| Pump | [0,0,0] | Leave room to back away, orbit, operate the handle and see Nigel drink. |

Start with a 3 m clear lane, widening to 4 m at bends. Try a 12 × 10 m near-level campsite pad and a 16 × 14 m clear pump area. Offset the tower to the north of the pump and the noticeboard to one side. Keep the duck’s route clear. Place Colin’s spanner joke after the repair if it prompts players to hunt for a missing tool.

## Next Codex task | Opening route greybox

Once Simon approves the build, create **one separate, editable test scene** for the campsite, reception, bend, gate and green. Run it directly with F6. Keep F5, the main menu and the working village intact. Use the existing player, HUD, pump, trough and Nigel encounter. Inspect their scene dependencies first. If shared behaviour must be extracted, preserve the existing test scene and verify both.

1. Place named markers at the five opening coordinates. Keep the JSON as a design reference with no runtime dependency. Use simple editable ground, collision, walls and hedges. Keep the van outside until its interior exists.
2. Set the spawn beside the door facing reception. Give a clear sightline to the clock at the bend and the pump at the gate. Use silhouette-only placeholders for distant districts.
3. Preserve existing inspection, first-person repair, partial progress, operation and one-time duck behaviour. Do not add a new water collection system, quests, final art, vehicles, dynamic lighting cycle, automatic navigation or gameplay saves in this pass.
4. Walk both ways without objective arrows. Check approach from both sides of the pump, camera collision, footing, return from repair, and that Nigel never blocks Dave. Test 16:9 and ultrawide. Record actual walk time, wrong turns and where the van first becomes visible on return.
5. Provide views from the van, bend, gate and trough. Report any untested behaviour. Update PROGRESS.md with the result and stop for review.

**Pass condition:** A first-time player finds the pump, repairs and tests it, encounters Nigel and can find the van again without coaching. The full 5–10 minute opening will additionally need water collection, tea and the radio clue in a later phase.


# Dave: Last Human | Art direction

**Stage 2.4 · Approved visual references 01–06 · Edition 1**

Muddlecombe should feel as if someone made it by hand, lived in it for years and stepped out five minutes ago. A thumbprint in the paint, a worn patch near a latch and two paper bags waiting outside a bakery tell three different stories. Put that detail where Dave will stop to look.

The six paintings below establish the visual direction. Use the level plan for distances, the story bible for continuity and PROGRESS.md for implementation status. Production settings and dimensions in [ASSET_LIBRARY.md](ASSET_LIBRARY.md) are starting points for tests. This document does not request gameplay changes.

## The two views that matter

**Walking behind Dave.** A landmark should be recognisable above a hedge. At the next bend, show the way through a break in a wall or a pool of sunlight. Frame the return journey too. The cream roof of the campervan should be visible before its wheels.

**Working with Dave’s hands.** Keep the part that moves easy to pick out against the body of the object. Give a bolt a broad brass face and a readable gap behind the handle. Place damage where the player can reach it. A completed repair should still look old, with one unmistakable improvement.

## Approved visual atlas

### 01 · Village Green

![Dave and Nigel beside the restored green pump, with the pond, clock and observatory behind](concepts/01_village_green.png)

**Primary visual benchmark.** Keep the oval of pale gravel around the pump open. Give the drip, water surface and bill of the duck room to read. Use the pond and pollarded willow as a pair. Separate the silhouettes of the tower and dome. In the playable opening, set stopped clocks precisely to 3:17. Nigel arrives after the first pump test.

### 02 · Campsite

![Dave with the empty kettle between his seafoam campervan and the reception hut](concepts/02_campsite.png)

Preserve the cream roof, seafoam body, gingham curtains and orange deckchair. Through the open van door, a warm wooden cupboard and two enamel mugs suggest a home. The blue arrow, bell and jug make the reception hut worth a second look. Keep a clear lane between the van and hut. No Nigel in the opening here. His independent menu appearance is fine.

### 03 · Cottages

![Three homes with teal, mustard and red doors and different rooflines](concepts/03_cottages.png)

Vary the roofline before changing paint. Pair the low pantile cottage with ceramic frogs, the tall slate gable with a rose and porch, and the thatched cottage with an unruly vegetable patch. Reuse door and window dimensions. Keep the slight lean in the trim so doorways and steps remain easy to traverse. Resident assignments remain story proposals.

### 04 · High Street

![Bakery, ironmonger, post office, pub and telephone box along a curving lane](concepts/04_high_street.png)

Read the street in three passes. From the green, see the red phone box. From the corner, recognise the awning and pub sign. At arm’s length, find Arthur’s bag and Derek’s bike panniers. Keep the telephone box accessible on all approaches. Build editable signs separately and proofread the final wording. The duck sign is a useful visual motif.

### 05 · Vegetation

![Four trees, four hedge and shrub types, and six ground planting groups](concepts/05_vegetation.png)

The oak spreads sideways. The willow branches from knuckles. The apple tree leans. The birch rises lightly above the hedge. Preserve those shapes as foliage gets simpler with distance. Group wildflowers where wheels and boots would spare them. Leave the centre of paths bare. Use separate ground plants so every tree does not repeat the same ring of daisies.

### 06 · Walls, fences and gates

![Stone boundaries, timber fencing, stile and four hinged gate designs](concepts/06_boundaries.png)

Honey limestone ties the village together. Put lichen on sheltered joints and wear on top stones. Vary the middle of each modular piece while keeping compatible ends. Hinges should make the direction of swing obvious. Keep a step-free way around the stile.

## Materials, colour and light

Use these working swatches to start a scene. Judge them together in Godot under the same light. The environment colours are proposed paint colours, not exact samples.

| Use | Colour | Treatment |
|---|---|---|
| Ironwork and pump | Petrol green `#245752` | Rounded casting seams, chips limited to edges, worn handle |
| Van panels | Seafoam `#639C87` | Soft enamel sheen, sun-faded upper edges |
| Stone | Honey `#CDA56D` | Several warm values, lighter mortar, contact darkening at joints |
| Roofs | Terracotta `#B65B39` | Shallow overlapping rows, occasional offset tile |
| Leaf masses | Olive `#839451` and deep green `#486B41` | Broad warm tops and cooler undersides |
| Navigation accents | Telephone red `#AD3527` and brass `#E9B94F` | Reserve saturated accents for distinct landmarks and use points |
| HUD | Cream `#F5EBD5`, ink `#392F29`, orange `#D87538` | Preserve the existing theme, icons and selection cues |

- **Shape:** Build the outline first. Bevel touchable edges. One crooked chimney per roof is usually enough. Keep hardware, locks and hinges substantial at gameplay distance.
- **Surface:** Favour matte clay, carved timber and soft cloth. Reserve sharper highlights for water, eyes, glass and polished metal. Keep painted shadows subtle so objects survive a later change in time of day.
- **Light:** Establish one warm morning sun, cool readable shade and gentle haze between hills. Protect detail on Dave’s hair and hoodie. Use clear focus through the repair area. Avoid a blur effect that hides working parts.
- **Motion:** Keep the camera smooth. Give wildlife a pause before a reaction. Move foliage tips gently and leave the trunk still. Respect reduced motion settings.
- **Humour:** Let props deliver the joke before Dave speaks. Avoid repeated jokes on generic scenery.

## Review before accepting an asset

1. Compare a Godot screenshot at the normal 4.5 m camera distance with the closest plate. Does the silhouette still read?
2. Orbit and approach from the other side. Check the heel of a wall, back of a sign or underside of a wing for holes, seams and baked highlights.
3. At repair distance, check prompts, reach, joint motion and a clear line of sight. Test 16:9 and ultrawide with the HUD on.
4. Revisit after the interaction. Record the before and after, performance on the test machine and any remaining defects in the asset checklist.

The six originals live in `docs/concepts/`. Keep the reference board out of the runtime import pipeline. Use a clean single-subject reference for each future image-to-3D test.


# Dave: Last Human | Asset library

**Stage 2.4 · Production checklist · Edition 1**

Use the [visual atlas](ART_DIRECTION.md) for art reviews. Each box represents an asset or a small related set. Tick it once the intended version passes an in-game review. An existing placeholder can stay in use until its replacement passes. The order below is a production proposal, not a request to change the build.

## Stage 2.5 | First three tests

### 1 · Nigel V2 — character and animation

- [ ] `nigel_v2` · Plate 01 · Hero wildlife

**Reference brief.** One plump, bottom-heavy mallard on a plain pale backdrop, full body in a three-quarter side view. Keep both orange feet visible and separated, head upright, wings folded, small curled tail. Forest green head, clean cream neck ring, chestnut bib, warm grey flanks, blue wing flash, mustard bill and two glossy beads for eyes. Leave off the vest, water, scenery and ground base. Match the current duck’s attitude.

**Prepare.** Keep the existing Nigel as a fallback. Measure his in-game standing height, foot contact and drinking reach against the actual trough. Plan independent head, bill, feet and wing movement. Inspect for fused toes, a sealed bill and a neck that cannot bend. Shape or rig those parts in Blender as needed. Leave an attachment point for the future vest.

**Accept when** his feet stay down through the waddle, his bill touches the water without passing through stone, his look towards Dave reads from behind the player, and his eyes remain visible in shade. Test both the menu and the first pump encounter. Keep existing waypoints, signals, subtitles, timing and one-time state.

### 2 · Straight wall — modular fit

- [ ] `wall_stone_straight_a` · Plate 06, top left · First boundary module

**Reference brief.** One level, straight section of rounded honey limestone with a slightly uneven cap and sparse golden lichen. Both ends visible. Leave flowers, grass and ground separate.

**Trial dimensions.** 2 m long along local X, 0.45 m thick, 0.9 m high. Origin at ground level in the centre. Snap ends at X ±1 m. Keep the end profile compatible with the next piece. Preserve the original model and adjust a working copy in Blender. Use a simple box collider.

**Accept when** five pieces make a 10 m run without gaps or flickering seams. Test from both sides on a 3 m lane, including a turn with the 4.5 m camera arm. Check the repair ray cannot pass through stone. If the camera crowds Dave, test a wider bend before changing the camera globally.

### 3 · English oak — canopy and performance

- [ ] `tree_oak_a` · Plate 05, top left · First canopy study

**Reference brief.** Broad uneven crown, two to four principal limbs, stout twisting trunk, exposed root flare and distinct overlapping leaf masses. Show the entire outline including the roots. Leave ground plants separate.

**Trial dimensions.** Start around 8 m tall with a 9 m crown. Ground origin at trunk centre. Use simple trunk collision and avoid camera collision on small leaves. Keep a version with simplified crown masses for hillsides.

**Accept when** the oak is recognisable in silhouette, Dave can pass under the chosen route, the clock remains visible from the bend and distant copies retain the crown shape. Compare the same camera view with one and then twenty instances. Record frame time, test resolution and hardware before setting budgets.

## Opening route | Next production batches

### Campsite and return journey · Plate 02

- [ ] `van_exterior` — seafoam and cream body, wheels, roof rack, mirrors and clear step. Separate sliding door and test headroom with Dave.
- [ ] `van_interior` — birch cupboards, workbench, gingham curtains, sleeping area and trophy shelf. Block out reach and camera clearance first.
- [ ] `van_tea_set` — empty kettle, separate lid, carrier and two enamel mugs. Align handle pivots and hand grips.
- [ ] `van_radio` — vintage case, dial and switches. Allow an inactive and working state.
- [ ] `camp_chair` — striped deckchair with seat and foot markers for a future seated pose.
- [ ] `camp_reception` — timber hut, stable door, counter, bell and arrow notice. Keep text editable.
- [ ] `camp_props` — jug, unsigned arrivals sheet, tent, bedroll, picnic blanket and spare peg tin.

### Lane and green · Plates 01, 02, 05 and 06

- [ ] `lane_surface` — compacted gravel, worn centre, quieter verges and bend transitions.
- [ ] `pump_body` — green casting, spout and brass bands. Preserve the existing outlet marker.
- [ ] `pump_working_parts` — separate bolt, pivot, lever, wooden grip, grime and removable web patches.
- [ ] `pump_trough` — hollow limestone rim, water plane and duck access. Test splash and fill positions.
- [ ] `green_pad` — worn gravel oval, scattered setts and two edge variants.
- [ ] `green_clock` — tower silhouette, editable face and independent hands. Stopped time 3:17.
- [ ] `green_pond` — bank, shallow edge, water surface, reeds and clear player return route.
- [ ] `green_furniture` — parish board, bench and editable repair tag. Leave Nigel’s path open.
- [ ] `hill_dome_proxy` — distinctive pale dome for the distant ridge sightline.

### Vegetation kit · Plate 05, left to right

The oak is tracked in the first batch. Build remaining pieces as their locations need them.

- [ ] `tree_willow_pollard` — knuckled crown beside pond and mill.
- [ ] `tree_apple_blossom` — leaning form for gardens and allotments.
- [ ] `tree_birch` — slender pale trunks on woodland edges.
- [ ] `hedge_box` — trimmed straight run with compatible ends.
- [ ] `hedge_hawthorn` — informal flowering lane edge.
- [ ] `shrub_dog_rose` — garden and wall accent.
- [ ] `fern_bracken` — shaded clumps.
- [ ] `grass_meadow` — low and tall tufts, slight colour variation.
- [ ] `flower_daisy` — small pale clusters at camp and green.
- [ ] `flower_buttercup` — yellow meadow scatter.
- [ ] `flower_foxglove` — upright verge accents away from the repair view.
- [ ] `flower_bluebell` — woodland drifts.
- [ ] `reeds_bulrush` — pond and mill edge groups.

### Boundary kit · Plate 06, left to right

The straight wall is tracked in the first batch. Reuse its end profile and material.

- [ ] `wall_stone_corner` — right-angle return with two snap points.
- [ ] `wall_stone_slope` — stepped course and upright caps. Fit to measured terrain.
- [ ] `post_limestone` — capped pier with hinge sockets.
- [ ] `fence_rail` — rough timber three-rail section.
- [ ] `fence_picket` — cottage pickets with slightly varied tops.
- [ ] `fence_hazel` — woven allotment hurdle.
- [ ] `stile_timber` — steps and handpost. Keep an alternative walkable path.
- [ ] `gate_farm` — five bars and diagonal braces.
- [ ] `gate_footpath` — low oak gate at reception.
- [ ] `gate_cottage` — teal planks and ring latch.
- [ ] `gate_iron` — green ironwork with a simplified collider.

For every functional gate, use separate posts and leaf, a hinge-axis origin and a clear swing arc. Check the latch from both approaches.

## Later batches | Schedule after route testing

- [ ] **Dave V3** — retain V2 as fallback. Review hair, silhouette, joints, tool sockets and finger poses separately. Test idle, walk, run and jump.
- [ ] **Tools** — spanner, duster, tape and digestive. Match hand and first-person offsets independently. Verify the handle stays in the palm through movement.
- [ ] **Cottage kit · 03** — low stone shell, two-storey gable and limewashed shell. Interchangeable doors, window boxes, chimneys, porch, pantiles, slate and thatch.
- [ ] **Resident details · 03** — ceramic frogs, blue watering can, roses and vegetable bed.
- [ ] **High Street · 04** — bakery, ironmonger, post office and pub façades. Build the phone box with separate door, handset and dial. Proofread editable signage.
- [ ] **Shop props · 04** — striped awning, two paper bags, loaves, brush, watering cans, post bike, panniers, pub bench and drake sign.
- [ ] **Distant districts** — greenhouse, sheds, mill wheel, footbridge, workshop, station canopy and observatory. Confirm their layouts before detailed production.

## Handoff standard

1. Keep the untouched generation, source reference and licence record together outside the Godot import tree. Record tool, date, project ID, visibility and rights evidence. Flag unresolved commercial clearance before release.
2. Save an editable Blender working copy and a versioned GLB. Use 1 unit per metre. Check scale, axes, normals, textures, pivots and material slots. Preserve skeletal transforms when testing rigs.
3. Keep approved runtime models under the existing asset structure. Use a Godot wrapper scene for scripts, collision, markers and interaction. Avoid editing imported internals or changing gameplay identifiers.
4. Test in a separate scene before switching production references. Record triangle count, texture sizes and measured performance. Use existing assets where they meet the brief.
5. Log each candidate in the table. Keep the previous working variant until the replacement passes. A visual approval does not imply technical or commercial clearance.

| Candidate | Source and version | Mesh / textures | Runtime test | Clearance | Decision |
|---|---|---|---|---|---|
| Nigel V2 | Pending | — | Menu and pump | Pending | Planned |
| Straight wall A | Pending | — | Five-piece lane | Pending | Planned |
| Oak A | Pending | — | One and twenty instances | Pending | Planned |


# Muddlecombe | World map and greybox brief

**Stage 2.1 · Proposed layout A · Metres · North up**
See [the world bible](WORLD_BIBLE.md) for place descriptions and [the story bible](STORY_BIBLE.md) for spoilers.

![Muddlecombe parish visitor map](MUDDLECOMBE.png)

The parish guide shows the valley as visitors remember it. Treat the train, ducks, lighting and clock faces as illustration. On Dave’s first morning the platform is empty, the clocks read 3:17 and Nigel appears only after the pump test. The guide does not establish a live train service, a population of ducks or exact paths.

## Greybox coordinates

Use the pump base as local origin. Godot +X is east, −Z north and +Y up. Each row is a suggested landmark position in metres. Translate the whole layout if the existing pump has a different origin. Keep existing IDs. These are working dimensions for playtesting.

| District | Anchor | X | Y | Z |
|---|---|---:|---:|---:|
| Campsite | Van door | −58 | 4 | 76 |
| Village Green | Pump | 0 | 0 | 0 |
| High Street | Red telephone box | 74 | 1 | −6 |
| Allotments | Greenhouse | 90 | 3 | 67 |
| Old Mill | Wheel | −96 | −3 | −12 |
| Woodland | Workshop | −97 | 10 | −91 |
| Railway Station | Ticket office | 103 | 7 | −91 |
| Observatory | Dome entrance | 6 | 25 | −157 |

## Routes and views

- **Opening walk.** Van → reception (−42, 3, 61) → bend (−11, 1, 46) → green gate (−19, 0, 20) → pump. Approximately 107 m along the centre line. Allow 3 m of clear walking width and widen the corners for the third-person camera. Time the journey using Dave’s actual walk speed.
- **Eastern loop.** Green → High Street → allotments → lane bend → green. Show the red telephone box beyond the green. Give the greenhouse path a stile-free route.
- **Western loop.** Green → mill → woodland → north side of green. Put the stream west of the mill. A repaired footbridge can open the waterside path back to camp. Keep the ordinary route open.
- **Northern loop.** High Street → station → hill junction → woodland. One spur climbs to the dome. Let curious players reach the terrace early. The workshop clue explains the controls inside.
- **Return walk.** Frame the seafoam van between hedges on the way down the lane. From the hilltop, keep a clear view to the green and at least two other things the player can restore.

## First playable route only

1. Preserve the test village and the menu scene. Sketch the new lane in a separate editable level scene. Reuse the existing player, van exterior, pump, trough and Nigel encounter.
2. Start at the van door until the interior exists. Show the empty kettle or water carrier and a direction to the pump. Use a gap in the hedge to frame the clock tower. Let the lane reveal the pump itself at the gate.
3. Place the board clear of the pump’s interaction area. Leave a clear approach from the wall for Nigel. Preserve room to back away from repair mode.
4. Let Dave test the pump, collect water and return by sight. Add the van interior, tea and radio beat in subsequent tasks. Keep the other six districts as distant silhouettes for this build.
5. Test a fresh player without a waypoint arrow. Record the first wrong turn, time to find water and whether the player can explain why they returned to the van. Check the route at both 16:9 and ultrawide. Aim for 5–10 minutes once the complete opening is playable.

**Ready for review when** a player can navigate both ways without prompting, understand the water problem, perform the repair, meet Nigel and hear the first clue without being forced to watch a cutscene.

## Scope guard

The full-game ambition is five chapters over eight districts. The 4–6 hour story, 8–12 hour completionist estimate, 12–15 major jobs and 25–35 small repairs remain hypotheses. Measure the opening before multiplying content. The next design task is the cast and resident connections. No gameplay changes are requested by this document.
