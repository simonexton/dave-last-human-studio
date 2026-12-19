# Backup & Recovery

Open **Library → Backup & Recovery** or select the small backup message on Today. The built app opens directly at [Backup & Recovery](http://127.0.0.1:4173/#backup). Use [the development link](http://127.0.0.1:5173/#backup) if you run Studio in development mode.

**Your Studio backup protects the information about your game. Keep separate backups of your original artwork and game project.**

## Your first backup

1. Save any open edits. Choose **Back up now**. Wait for the message confirming that Studio saved and verified your copy.
2. Check the destination shown at the top. Studio starts with **Studio → backups → managed** on this computer.
3. Choose **Download backup** to keep an independent private copy. Save the ZIP unmodified on a separate drive. A same-drive copy can help with accidental edits, but a failed drive can take both copies.
4. To check a downloaded copy, choose **Restore backup**, select the ZIP, read the comparison and choose **Cancel**. Previewing changes nothing. Keep at least one verified private copy off the computer.

A successful browser download request cannot tell Studio where you saved the file. The history counts verified managed copies. It does not certify external storage or a sync service. ZIPs contain private, unencrypted development material. Keep them somewhere only you can access.

## Automatic backups

Automatic backups start enabled. The first server start creates a verified recovery point if one is needed. After that Studio checks daily at **12:30 local time**. Unchanged saved work skips the duplicate. Choose every hour, every six hours, daily, weekly or disabled under **Automatic backup settings**, then **Save settings**. Daily and weekly schedules use your chosen local time. Check the next scheduled time on the status card.

The browser can be closed. The Studio server and computer must be running. Studio checks for missed backups at startup. There is no background Windows service. Safety backups before restoring, importing JSON or making major changes still apply when scheduled backups are disabled.

- **Green** means a recent verified copy is available. The line beneath it tells you if there are newer saved changes.
- **Amber** means a backup is recommended. Check the destination and due time. Choose **Back up now** to capture important progress immediately.
- **Red** means a backup or verification needs attention. Review the message, reconnect the drive if needed and retry. Expand **Activity and technical details** under Backup history for recent events.

## Use another drive

Open **Backup location → Change destination**. In the Windows folder picker choose an existing private folder on the external drive, outside Studio, Art and Game. You may choose a locally available synced folder if you understand where your sync software sends private files. Studio uses local files only. Avoid shortcuts, linked folders, drive roots and network paths.

Choose **Test destination** to check access and **Open backup folder** to view the folder. Choose **Back up now** before unplugging the drive. Keep it connected when automatic or safety backups are due. If disconnected, Studio keeps the destination and stops changes requiring a safety backup. Reconnect it, test and retry. **Restore default location** explicitly returns to the local folder. Changing destinations leaves existing files in place.

## Find, verify and keep an important version

Search **Backup history** by date, type or label. Use a row’s three dots for **Verify again**, **Download**, **Preview restore**, **Open containing folder** or **Rename label**. For a milestone, add a label such as “First playable campsite” and choose **Keep forever**. Labels leave filenames alone. Manual managed copies start protected.

**Automatic deletion starts off.** To opt in, open **How many backups to keep**, review the limits, choose **Preview retention** and read the list before checking the agreement and enabling deletion. Cleanup only follows a newly verified copy. Protection, the last verified point and unrelated files are preserved. Saving new settings, changing destination or restoring a backup turns automatic cleanup off. To delete an eligible managed copy yourself, remove protection, choose **Delete backup** and confirm. Deletion cannot be undone in Studio.

## Restore an earlier Studio

1. Save current work and keep a separate copy first. Close other Studio editing windows.
2. Open a history row and choose **Preview restore**, or choose **Restore backup** and select your original Studio ZIP. The three-document ChatGPT ZIP on Handoff serves a different purpose.
3. Compare the record and asset counts. Expand the changed fields, decisions, reviews, associations, artwork settings, message and guide history. Check unavailable artwork paths. **Cancel** if anything is unexpected.
4. To replace the library, tick the confirmation and choose **Restore reviewed changes**. Studio verifies the selection and creates a verified **Before restore** copy. If this fails, fix the problem and preview again.
5. Check Today, Ideas, approvals, Handoff and **Assets → Asset Library → Check files**. If you need your more recent progress back, preview the **Before restore** copy in history.

Historical source files are immutable. If Studio reports differences, use a separate installation with the matching archive. Never overwrite newer originals to force a match. A legacy ZIP without a message or artwork settings leaves those current values intact.

## After computer failure or on a new computer

1. Recover a clean copy of the Studio application with its bundled records and matching historical archive. Use [Run Studio](RUN_STUDIO.md) to install dependencies and start the server. Leave any damaged installation untouched.
2. Recover **Art** including its hidden **.studio-art-bin** folder and **Game** separately. Put them beside **Studio** with their original relative folder structure. The Windows username and parent folder can change. Studio can restore records before the external folders are available.
3. Use **Restore backup** to select your most recent independent Studio ZIP. Review and confirm as above. A new installation has its own local history. You can still select any compatible older ZIP directly.
4. Refresh Art Folders and run **Check files**. Compare missing paths with the dated Art or Game copy. Restore missing originals separately or reconnect the correct files through the Asset Library. Check preferred models and current versions. Keep unmatched records for review.
5. Rechoose your backup destination on this computer. Check the schedule and make a new verified backup.

## If something goes wrong

- For a locked file, close the application using it and retry. For storage or permission errors, free space or select a writable destination. Keep the last working ZIP safe.
- If verification fails, retain the suspect ZIP for inspection and use an earlier verified point. Do not edit or recompress the ZIP. If local history is damaged, preserve the backup folders and recover using the ZIP picker in a fresh Studio copy.
- If a restore was interrupted, stop editing. Preserve the affected installation and its recovery information. Use the newest **Before restore** ZIP in a separate clean installation. Never remove a recovery marker just to continue.
- For interrupted physical artwork operations follow [the artwork recovery instructions](ASSET_LIBRARY_GUIDE.md#manage-artwork-and-versions). Restoring Studio cannot undo moves or permanent deletions in Art.

## What travels with a ZIP

The ZIP includes the complete record collection, relationships and decisions, plans, ideas, reviews, asset and screenshot links, historic source files, the saved ChatGPT message setting, artwork guide history, package settings, selected models, Tripo overrides, version choices, archive preferences, bin receipts and schedule and retention preferences.

Back up the Studio application separately, including its default message, artwork standards and historical archive. Keep Art and Game separately. The ZIP excludes app code, Git history, installed dependencies, external originals, generated exports, cached previews, temporary uploads, local backup history, previous backups, machine permissions and browser display choices. Do not put credentials in project notes.

See [Stage 1.8](STAGE_1_8.md) for implementation and verification details.
