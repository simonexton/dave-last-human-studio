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

## Working with records

- Ctrl+K searches the library. Quick capture starts an idea. Change Kind for other records. Use Links for associations and Prerequisites for directed requirements. Link puzzles to their chapters and districts. The board's arrows and workflow menus work with a keyboard.
- Today uses the latest dated closeout's next action, falling back to the first planned task. Write closeouts under Handoff. Approval and implementation remain independent. Flag contradictions for Simon in the editor.
- Each record lives in records as UTF-8 JSON. Keep its ID and filename stable. External edits require a browser refresh. If another edit wins, copy your draft before reloading. Do not paste secrets, local absolute paths or private conversations. Chat suggestions accept a JSON array such as `[{"id":"recovery","source":"archive/SESSION.md"}]`. Check the diff before applying. Existing IDs merge by field, arrays replace, and new IDs require complete records.
- Archive hides a record without breaking references. Use Archive → Archived records to restore it. Original sources remain read-only. Assets → Check Art & Game paths checks recorded relative filenames on demand. It does not open models or infer visual approval.
- Both Markdown exports contain spoilers. The story toggle only hides the story catalogue. Studio refreshes exports after saves. After direct file edits run `node scripts/context.mjs`. Validation alone uses `node scripts/context.mjs --check`. Neither command needs npm packages.

## Continue in ChatGPT

In Handoff, refresh the exports, download both Markdown files and attach them to a new private conversation. Copy the recovery message and paste it alongside the attachments. If clipboard access is blocked, use the selected text and copy it manually.

The short export includes priorities and decisions. The full export includes all records and a historical appendix. Current decisions take priority. Refresh reads Studio files only. It does not fetch chats or inspect Game and Art. The page checks freshness when opened, on focus and every 15 seconds while visible. Local time, full and short record counts come from the last successful pair. The ignored file `exports.local` keeps those details available if a document goes missing.

Edit message and Save changes store a personal prompt in the ignored file `recovery.local`. The default lives in `recovery-message.txt`. Copy uses the visible draft while editing. Save it before leaving the page or downloading a backup. The message stays separate from the Markdown documents.

## Private backup and recovery

1. Download a Studio ZIP in Handoff and keep a dated private copy. Version 2 includes the records, the complete archive with images and your saved recovery message setting in `studio.json`. A default setting uses the installed Studio default. Keep the application repository and external Game and Art assets separately. Exports are reproducible. GitHub only protects changes committed and pushed.
2. To restore, take a fresh backup first. Select the unmodified Studio ZIP under Handoff, review record and message changes, then confirm the restore. Version 1 ZIPs leave your saved message unchanged. Only the matching historical archive is accepted. Studio never overwrites the originals. If historical files differ, use a separate matching Studio checkout. Both versions accept Studio-generated uncompressed ZIPs up to 64 MB of contents.
3. Before each record write the server saves the previous record array under ignored backups. For selected recovery, copy the affected objects as a JSON array into Chat suggestions and review the diff. This merges fields and leaves other records alone. For exact recovery use the ZIP workflow. If damaged JSON prevents startup, stop Studio, preserve the damaged file separately, and recover its object from a trusted snapshot into records with the same ID and filename. Validate before restarting.

## Checks

Run `npm.cmd test` for API and recovery tests. With Microsoft Edge installed, run `npm.cmd run build` then `npm.cmd run smoke` while both ports are free. Browser edits and restore tests run against temporary copies under .local. Launch checks use a read-only preview against the real library.
