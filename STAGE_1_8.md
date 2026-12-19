# Stage 1.8 — Automated Studio backup and recovery

Awaiting Simon’s visual approval. [User guide](BACKUP_AND_RECOVERY.md) · [Local Backup & Recovery page](http://127.0.0.1:4173/#backup)

## Audit and boundaries

Before implementation, `backups/pre-stage-1-8.zip` passed the original reader and a byte comparison against every record and historical file. The starting library held 271 records, including 98 assets, 17 ideas and 11 visual approvals, with 957 links, three prerequisites and 580 file associations. There were 35 historical files.

| Location | Treatment |
| --- | --- |
| records/*.json | Preserve exact file bytes, stable IDs, timestamps, unknown fields, relationships, development history, archived records, reviews, approvals and relative paths. |
| archive/ | Keep historical documents, data and images. Verify against the installation’s immutable historical sources. |
| recovery.local | Save the customised starting message or the null setting for the installed default. |
| artwork.local | Store all saved guide versions, package locations, Tripo and budget overrides, preferred model paths, current and archived paths, created versions and bin receipts. |
| protection.local | Store frequency, preferred local time and retention counts. The defaults apply when the file is absent. |
| .local/backup-history.json | Machine-local authorised destination, directory identity, managed recovery points, labels, pins, pending job, activity, next check and cleanup consent. Never imported from a ZIP. |
| .local/studio-write.lock, .local/restore-pending.json and .local/art-operation.json | Local coordination and interruption markers. Do not transfer pending operations to another machine. Preserve affected installations for investigation. |
| backups/ | Existing per-write JSON snapshots, dated ZIP files and managed copies stay separate. No recursive backups or adoption of unrelated files. |
| exports.local, START_NEW_CHAT.md, FULL_CONTEXT.md | Derived from the library. Regenerated through the existing exporter. |
| .local indexes, thumbnails, logs, test fixtures and uploads | Local working data excluded. The Art index may rebuild when browsing. |
| Browser storage | Gallery, list and package display modes, previous destination, scroll offsets and discovery timestamps are convenience state. No approvals, custom prompts, Tripo overrides or current versions depend on it. |
| App repository and runtime | Keep application source, defaults, example TRIPO.json, dependencies and Git separately. |
| Art and Game | External originals, screenshots, models, physical Artwork Bin and Godot project are outside the Studio backup. |

The prior v2 ZIP already included records, historical files, the message setting and artwork settings. It had no managed destination, automatic scheduling, retention history or per-file SHA-256 manifest. Existing record JSON snapshots remain a separate edit aid. Application credentials and environment files are outside the input set. Common private-key and token patterns are rejected. Arbitrary project text is private and cannot be automatically certified free of secrets.

## Backup architecture

- `api.mjs` extends the existing uncompressed v2 ZIP. `studio.json` now carries portable policy, sorted entry checksums and an aggregate SHA-256 of metadata and content hashes. Creation time is excluded from change detection. Earlier v1 and v2 archives remain readable. Absent legacy settings retain the corresponding live values.
- The reader restricts entries to the matching historical inventory, stable record filenames and studio.json. It enforces unique names, stored entries, 65 MB ZIP input, 64 MB extracted total, a 12,000-entry ceiling, canonical ZIP reconstruction, metadata and record schemas, IDs, relationships and dependency validation. Never execute archive contents. Checksums detect damage. Use only trusted private backups.
- `protection.mjs` uses the local server and the existing loopback, host, origin and request-header restrictions. Destination changes use a native Windows picker. HTTP clients cannot submit a target path. Directory identity and real paths are checked before writes. Drive roots, links, Art, Game and arbitrary Studio subfolders are rejected. The default is the ignored `Studio/backups/managed` folder to stay inside the Studio-only workspace. No independent copy is implied.
- The local write lock serialises Studio writers and timer jobs. New ZIPs use a UUID, local timestamp and type. The server validates a flushed temporary file against the snapshot, rechecks source state, publishes exclusively and checks the published bytes before recording success. A hard link allows exclusive publication on supporting volumes. Other supported volumes use exclusive file copying. Interrupted job metadata permits removal of the known temporary file. Unknown ZIPs are left alone.
- The scheduler checks startup and every minute while the backend runs. The initial default is daily at 12:30 local time. Missed intervals coalesce into one check. The latest accessible managed snapshot at the selected destination supplies the comparison. Normal browsing and individual edits do not create managed copies. Bulk edits, record archiving, JSON imports, catalogue changes, artwork operations that rewrite records and restores require verified safety points.
- Retention is off by default. The union of recent automatic copies, latest per day, ISO-style Monday week and calendar month, recent safety copies and protected items survives cleanup. Defaults are 24 recent, 14 daily, 8 weekly, 12 monthly and 10 safety copies. Manual ZIPs start pinned. Explicitly unpinning opts a manual point into removal. The preview binds the policy, folder identity and current removal list. Only tracked, accessible items at the current destination are eligible for scheduled cleanup. Another good point must pass verification before deletion. A pre-restore job skips cleanup.
- Restore preview binds the selected ZIP bytes, current snapshot, messages, artwork settings and record revision. A confirmed restore verifies the ZIP again, saves a verified pre-restore point and rechecks live state. The existing atomic writer records undo steps, validates the restored library and rebuilds exports. Failure reverts changes. A persistent interruption marker blocks further writes after an incomplete restore. Use the last pre-restore ZIP in a clean matching installation. Studio never restores destination authority or enables cleanup from a ZIP.
- A matching application archive is required for historical evidence. A difference blocks application and is shown for comparable entries. No existing historical file is replaced. Restoring associations does not require the external files. The preview identifies missing artwork where supported. Recheck all links through the Asset Library after reconnecting folders.

## Verification evidence

The recovery rehearsal builds a snapshot of the live Studio library, then restores it through the browser into a disposable installation with a changed record and prompt. All 306 record and history files matched SHA-256. All 271 structured records, artwork settings, recovery message and portable policy matched. Zero differences. No live restore was performed.

The automated coverage in `tests/protection.test.mjs` and `tests/protection.mjs` includes changed and unchanged schedules, catch-up, storage isolation, a simulated disconnected destination, interrupted staging, blocked imports, protection, retention consent, corruption, rollback, settings, missing and relocated Art, managed downloads and browser restore. Windows folder selection is injected in isolated tests. No physical drive was disconnected. Other tests exercise legacy ZIPs, Handoff and the artwork workflows.

[Live page](.local/backup-live.png) · [Automatic settings](.local/backup-live-settings.png) · [Today](.local/backup-live-today.png)

[Fixture history](.local/backup-history.png) · [Verification](.local/backup-verification.png) · [Restore comparison](.local/backup-comparison.png) · [Mobile](.local/backup-mobile.png)
