# Dave Last Human Game Studio

Run these PowerShell commands from Studio. This machine has a private Node 22 LTS copy in the ignored .local folder. Select it for the current terminal with

```powershell
$env:Path = "$PWD\.local\lts\node_modules\node-win-x64\bin;$env:Path"
node --version
npm.cmd run dev
```

Open http://127.0.0.1:5173 and use Ctrl+C to stop. On Windows the development server restarts when the API, server, export library or default message changes. Refresh the browser after source changes. If Handoff reports an older server, stop the existing process with Ctrl+C and run `npm.cmd run dev` again. On a fresh checkout, install Node 22.12+ LTS or Node 24 LTS, then run `npm.cmd ci` once before `npm.cmd run dev`. The private runtime is optional and is excluded from Git.

For the built version, stop development and run

```powershell
npm.cmd run build
npm.cmd start
```

Open http://127.0.0.1:4173. Run one server at a time. The Studio expects the numeric loopback address. It needs no network connection after installation.

## Art Folders and Asset Library

Assets, Art Folders and Home always return to the top of Art. See [Simon’s guide](ASSET_LIBRARY_GUIDE.md) for the simplified Stage 1.6c artwork workflow and [Stage 1.6b](STAGE_1_6B.md) for folder navigation and package views. Use Import ZIP in the desired Art folder or extract artwork yourself and return to Studio. See [Stage 1.6](STAGE_1_6.md) for import and artwork guide recovery. Choose Asset Library for production records. See [Stage 1.5](STAGE_1_5.md) for discovery and preview limits.

See [Simon’s guide](ASSET_LIBRARY_GUIDE.md) for artwork, models and reviews and [Stage 1.4](STAGE_1_4.md) for matching rules and data fields. This version uses Sharp and yauzl locally. Use the supplied Node 22 runtime or a recent Node 24 for Zstandard Blender support. Run `npm.cmd ci` after upgrading a separate installation. Restart the server after updating.

The Studio ZIP excludes external originals. Keep dated, verified backups of Art and Game separately. Current Art Git tracking covers only its README. To reconnect, restore the real sibling folders named Art and Game with the same relative paths. Then use Check files. Never replace a newer original with an older copy during recovery.

## Working with records

- Ctrl+K searches the library. Quick capture starts an idea. Choose Create another record type for other records. Use Related to for associations and Prerequisites for directed requirements. Link puzzles to their chapters and districts. The board's arrows and workflow menus work with a keyboard.
- Today uses the latest dated closeout's next action, falling back to the first planned task. Write closeouts under Handoff. Approval and implementation remain independent. Flag contradictions for Simon in the editor.
- Each record lives in records as UTF-8 JSON. Keep its ID and filename stable. External edits require a browser refresh. If another edit wins, copy your draft before reloading. Do not paste secrets, local absolute paths or private conversations. Chat suggestions accept a JSON array such as `[{"id":"recovery","source":"archive/SESSION.md"}]`. Check the diff before applying. Existing IDs merge by field, arrays replace, and new IDs require complete records.
- Archive hides a record without breaking references. Use Archive → Archived records to restore it. Original sources remain read-only. Assets → Asset Library → Check files verifies indexed paths and checks reviewed model content. File availability never grants visual approval.
- Both Markdown exports contain spoilers. The story toggle only hides the story catalogue. Studio refreshes exports after saves. After direct file edits run `node scripts/context.mjs`. Validation alone uses `node scripts/context.mjs --check`. Neither command needs npm packages.

## Working with ideas

1. Select Quick capture anywhere, or Capture idea on Today or Ideas. Enter just a title and choose Save idea or press Ctrl+Enter (Cmd+Enter on Mac). View idea opens the saved page. Escape asks before discarding changes.
2. Use Edit to add a description, preview formatting, select a category or create one, and search Related to by name. Select a chip to remove it. Custom categories are available while a record uses them. Ideas supports search, status and category filters, sorting, and a remembered list or card view.
3. Develop idea keeps a proposal for further exploration. Approve idea asks for confirmation before agreeing to include it in the game. Production progress stays separate.
4. Under More options, Add to roadmap lets you review a planned task before creating it. Open task takes you to the existing task. The board controls task progress.
5. Park for later keeps the idea and its approval. Use the Parked filter and Return to ideas to bring it back. Archive hides it until you restore it from Archive → Archived records.
6. To share privately, use Handoff. The short briefing includes updated, categorised, staged, approved and roadmap-linked ideas. Use the full context for every idea, including older undated notes. Nothing is uploaded automatically.

### ChatGPT suggestions

Ask for a JSON array. Use a fresh unique ID for a new proposal. This example is also available under Handoff → JSON format for ChatGPT.

```json
[{"id":"idea-your-unique-name","kind":"idea","title":"Your title","body":"","decision":"proposed","workflow":"ideas","ideaCategory":"Gameplay","links":["dave"],"source":"ChatGPT suggestion"}]
```

For an existing idea, send only the ID and intended changes, for example `[{"id":"idea-your-unique-name","ideaCategory":"Humour"}]`. Review the diff, especially approval and links. Omitted fields survive. Arrays replace previous arrays. Supply real ISO timestamps if known. Older entries without dates remain undated.

### How Studio shows status

Quick capture uses `Simon — Quick capture` as free-text source and records both created and updated times. Missing `ideaCategory` means Uncategorised. Technical `category` stays independent. Optional `ideaStage` values are `new`, `exploring` and `parked`. Return sets it to `new`. Rejected, superseded and historical decisions retain their labels. Otherwise Parked takes priority, then Planned for a live linked task or planned workflow, then Approved for approved or established decisions, then Exploring or New idea. A planned card indicates roadmap membership. See the linked task for its actual progress. A task links to the idea by stable ID, visible under Referenced by. Archived tasks can be reopened and restored. Only approval changes update the creative decision.

## Continue in ChatGPT

At the top of **Handoff**, choose **Refresh documents**. Choose **Download all three documents**, extract the ZIP and attach the three Markdown files to a new private ChatGPT conversation. You can also download each file individually. Choose **Copy message** and paste it alongside the attachments. If clipboard access is blocked, use the selected text and copy it manually. Studio never sends files to ChatGPT.

The ZIP for ChatGPT contains only START_NEW_CHAT.md, FULL_CONTEXT.md and ARTWORK_GUIDE.md. It cannot restore Studio. Use the separate **Studio backup and recovery** section for database backups.

The artwork guide uses the saved Studio version or the project-wide standards in `artwork-standards.md`. Choose **Set up artwork guide** to review and personalise the standards. Confirming saves an independent version in Studio. The original Art packages remain untouched.

The short export includes priorities and decisions. The full export includes all records and a historical appendix. Current decisions take priority. Refresh reads Studio files only. It does not fetch chats or inspect Game and Art. The page checks freshness when opened, on focus and every 15 seconds while visible. Local time, full and short record counts come from the last successful pair. The ignored file `exports.local` keeps those details available if a document goes missing.

Edit message and Save changes store a personal prompt in the ignored file `recovery.local`. The default lives in `recovery-message.txt`. Copy uses the visible draft while editing. Save it before leaving the page or downloading a backup. The message stays separate from the Markdown documents.

## Private backup and recovery

1. Download a Studio ZIP in Handoff and keep a dated private copy. Version 2 includes the records, the complete archive with images and your saved recovery message setting, artwork guide versions and imported package locations in `studio.json`. A default setting uses the installed Studio default. Keep the application repository and external Game and Art assets separately. Exports are reproducible. GitHub only protects changes committed and pushed.
2. To restore, take a fresh backup first. Select the unmodified Studio ZIP under Handoff, review record and message changes, then confirm the restore. Version 1 ZIPs leave your saved message unchanged. Only the matching historical archive is accepted. Studio never overwrites the originals. If historical files differ, use a separate matching Studio checkout. Both versions accept Studio-generated uncompressed ZIPs up to 64 MB of contents.
3. Before each record write the server saves the previous record array under ignored backups. For selected recovery, copy the affected objects as a JSON array into Chat suggestions and review the diff. This merges fields and leaves other records alone. For exact recovery use the ZIP workflow. If damaged JSON prevents startup, stop Studio, preserve the damaged file separately, and recover its object from a trusted snapshot into records with the same ID and filename. Validate before restarting.

## Checks

Run `npm.cmd test` for API and recovery tests. With Microsoft Edge installed, run `npm.cmd run build` then `npm.cmd run smoke` while both ports are free. Browser edits and restore tests run against temporary copies under .local. Launch checks use a read-only preview against the real library.
