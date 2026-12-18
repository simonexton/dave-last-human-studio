# Studio 1.1 · Reconciliation report

18 December 2026 · Private · Story spoilers

**Studio is running. Game development stays paused.** The active card is [project history and design reconciliation](records/recovery.json). The initial Studio build is done. The next decision concerns the scope of the return to the van.

| Audit | Result |
| --- | --- |
| Records | 105 → 245. Added 140, updated 41, unchanged 64, removed 0. All previous IDs, body text, decisions, links and prerequisite lists retained. |
| [Game history](records/history-game.json) | 23 commits from 15–18 December through 6825fab. 69 numbered entries include planning, tests, substages and two future ideas (2.10.7–8). Historical notes stay off the seven-task board. |
| Assets | 52 → 91 records including historical groups. 50 have file paths, 39 have runtime evidence, including related components sharing one model. All 83 primary Art and Game path checks passed. |
| [Systems](records/history-systems.json) | 18 live systems covering movement, cameras, inventory, interaction, repairs, water, Nigel’s encounter and companionship, seating, menus, settings, HUD, audio, village traversal, lighting, ground, plants and trees. Five design entries cover progression saves, comfort, van upgrades, clues and a day/night cycle. |
| Integrity | 845 associations and three directed prerequisites. No duplicate IDs, repeated stage numbers, isolated records, missing targets or cycles. Eight archive previews match Game images byte for byte. |

## Findings for Simon

- **Oaks** — Game 6825fab and Art/Environment/Trees/INDEX.md establish two Hero and two Thin instances. They shared a placeholder description in Studio. The original GLBs, Blender derivatives and runtime meshes are distinct. F5 approval remains open and [evaluation](records/trees.json) stays paused.
- **Milestone 1** — The playable slice reaches pump operation and Nigel. The older Project Bible also expects tea, the radio and reloadable progress. Decide [what belongs in this milestone](records/question-scope.json) and what unlocks the radio. The kiosk is scenery. Its proposed call needs a repaired line and clock signal, with repair order still open.
- **Visual evidence** — [Review discrepancies](records/question-review.json) cover Nigel’s stale pending notes, deferred movement and bench revisions after initial acceptance. The current Dave candidate has 18 actions. Fourteen describes an earlier checkpoint. The pump assembly passed integration review. Live presentation, tool grips, furniture, ground finishes and the rendered Mac encounter still need evidence.
- **Story** — The Story Bible resolves older TBDs for Arthur’s motive, the villagers’ return and the caretaker offer. Keep Dave’s exemption, the wider world, caller, finale interaction and post-credits play open. Choose [first-walk resident traces](records/question-walk.json) before treating the eight proposed residents as established.
- **Recovery** — Art Git tracks only its README at 25823fe. Back up the Art working files independently before relying on repository history. Locate [rights evidence and Dave’s export provenance](records/question-rights.json). No dedicated Dave reel or full chat export was found. See [audit notes](records/history-audit.json) for missing stage labels. No numbers were assigned to undocumented tool passes.

## Verification and repeat procedure

The ignored backup `backups/pre-stage-1-1.zip` unpacked to all 105 original records and the matching archive. Restore via Handoff as described in [RUN_STUDIO.md](RUN_STUDIO.md). The reconciled ZIP also passed a round trip. No Game or Art edits, game execution, archive edits, model copies, commits or pushes. Runtime findings use source inspection and existing test reports. Simon retains visual sign-off.

1. Before another pass, save a new Handoff ZIP. Compare the current Game revision and local changes with the history index, then check Art indexes and files. Treat the archive and exports as historical evidence.
2. Match by stable ID and the exact Game `stage` label. Reuse existing board IDs such as `trees`. Search both source and runtime paths before adding an asset. Shared assemblies can have distinct parts. Preserve body edits and unknown fields. Use Handoff import preview for changed fields only, merging links first because arrays replace. Keep dependency changes separate.
3. Run `node scripts/check-reconciliation.mjs` with both siblings present. This optional read-only check validates the graph, unique stage labels, delivery and review fields, and 357 distinct referenced files at this checkpoint. It checks existence only. Repeat the comparison before accepting new evidence. A second pass here produced no record changes.
4. Run `node scripts/context.mjs` and `node scripts/context.mjs --check`. Both handoffs are derived. The dashboard’s archive reader previews Studio images. External references may display as unavailable in the reader even when the asset path check succeeds.

All four API tests, type checking, production build, desktop/mobile smoke tests, eight district links, archive navigation, board persistence and both launch modes passed. The archive test now compares all original hedge links while still requiring the tree association. Vite reported a busy WebSocket port during launch checks. Both HTTP previews succeeded.
