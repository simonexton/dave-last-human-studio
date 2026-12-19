# Stage 1.6c · Simplified artwork workflow

Awaiting Simon’s visual approval. Studio only. No changes to Game, original Art, models, records or approvals.

## Try it

Open **Assets → Environment → Vehicles → Dave’s Campervan** and choose **Overview**. The four views come first. Click a card for the original, or use the large download button for all matching images. **Open Tripo** opens the official site in a separate tab. Choose Multi-view and upload the files yourself. No images or instructions are sent automatically.

Studio requests each file separately. Your browser controls how many it accepts. Check Downloads, then use the icon on a missing image or extract **Download ZIP**. Studio identifies views by filename and folder, so review any missing or repeated direction labels before uploading. It cannot verify camera angles from the pixels.

Drop a finished model into the upload area and review the filename and destination before saving. Compatible GLBs have an interactive preview. **Copy instructions for Codex** works before uploading a model. Check the copied text before sharing it.

**More (•••)** holds folder tools, screenshots and the artwork guide. Use **Files & folders** for search, individual files and associations. See [Simon’s guide](ASSET_LIBRARY_GUIDE.md).

## Recovery and checks

The verified backup is `backups/pre-stage-1-6c-2026-12-19T01-50-27.zip`. It covers Studio data, including the saved guide. Keep Art and Game backups separately. All 306 record and archive entries matched the backup, including 271 records, 98 assets and 11 visual approvals.

Run `npm.cmd run build`, `npm.cmd test` and `npm.cmd run smoke` with Studio’s Node 22 runtime. The campervan check uses the existing artwork for read-only downloads, compares PNG and ZIP contents byte for byte, simulates suppressed downloads, checks 1920 × 1080, 1366 × 768 and 390 × 844 layouts and drops a sample GLB into a disposable copy. The model screenshot shows this test file.

[Home](.local/simple-home.png) · [Campervan](.local/simple-campervan.png) · [Tripo](.local/simple-tripo.png) · [Model upload](.local/simple-model.png) · [More](.local/simple-more.png) · [Mobile](.local/simple-mobile.png)
