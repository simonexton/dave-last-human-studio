# Simon’s Art Folders and Asset Library

## Finding your way around

Click **Assets**, **Art Folders** or the house marked **Home** to return to **My Art Folders**. Each clears searches and temporary filters and brings you back to the top. Your grid or list choice stays as you left it.

Choose a parent in the breadcrumb trail to jump there. Use the arrow to go up one folder, or your browser’s Back and Forward buttons to retrace your route. Cards use readable names such as **Wall** with the stage and version underneath. Breadcrumbs show the names on disk.

Open **Docs → ARTWORK_GUIDE.md** to read the general guide. **Current Studio artwork guide** means the text matches your saved version. For a different guide, review the text and confirm before making it active.

Open **More (•••)** for **Upload files**, **New folder**, **Refresh**, folder paths and help. Use **More → Show technical files** to reveal supporting files. In a package, open **Files & folders** to search or browse the original files.

## Manage artwork and versions

Start in **Assets → Art Folders**. Open the three dots on the item you want to change. On a grouped card, check the version shown first. Choose **Files & folders** in the parent folder to see individual cards, then **Group versions** to put them together again. Inside a package, **Files & folders** shows the actual contents.

- **Rename** lets you edit the name and check the resulting location before confirming. Keep the file extension and any package stage and version ending.
- **Move to** opens a folder picker. Use Home, the breadcrumb trail or your last destination. Open the folder you want, check both paths and choose **Move here**. **New folder** creates a real folder immediately, even if you later cancel the move.
- **Duplicate** makes a separate candidate. Edit the suggested name ending in `_Copy` and choose another destination if needed. The copy includes the files. It gets no new Studio registration, review history or approval.
- **Create new version** proposes the next free number in that folder. For example, `Wall_2.11.1_V2` becomes `Wall_2.11.1_V3`. Check the name and contents before confirming.

For a new version, copy the **complete package** to keep all files, including models. **Copy artwork and instructions only** keeps supported pictures and documents at the top level and under Design, References and Tripo, plus the top-level TRIPO.json. It skips models and separate review folders. **Create an empty version folder** gives you a place to upload fresh work. To import an already prepared version, import its ZIP beside the earlier package.

Recognised packages in the same folder with the same name and stage before `_V1`, `_V2` and so on share a card. Open it and use the version menu beside the name. **Make current version** chooses which one opens by default. Otherwise Studio shows the highest active version. This choice is separate from approval, in-game use and which model you select for Codex.

Choose **Compare versions**, pick two versions and select the view you want. Compare concept pictures, matching sides or screenshots where available. Use the interactive model viewer for compatible models.

### Hide artwork or move it to the bin

**Archive** hides an item and leaves its files in place. If you archive the current version, check which remaining version Studio displays. Use **More → Archived artwork → Restore** to bring it back, or include archived artwork when searching. The record archive in the sidebar is separate.

**Move to bin** physically moves the item. Check the name, contents and warnings first. For linked work, keep the package together and use Archive if Studio blocks a move. Close open files before moving them. Studio cannot check every reference inside Blender projects, scripts or notes. If you know another project needs the old path, archive instead.

Open **More → Artwork Bin** and choose **Restore**. Studio checks the files and offers the original location. If occupied, change the name, choose another destination or restore the folder as a new version. Studio never merges folders. **Delete permanently** is irreversible through Studio. It requires separate confirmation and, for a folder, typing its exact name. The bin stays until you choose what to remove.

### Back up before reorganising

1. Save a Studio backup in **Backup & Recovery** for records, version choices and archive settings.
2. Separately back up **all of Art**, including the hidden `.studio-art-bin` folder. Keep a separate Game backup too. Verify you can read each backup.
3. Restoring a Studio ZIP leaves physical artwork where it is. After restoring older settings, refresh Art Folders, use **Asset Library → Check files**, check the current versions and reselect any missing models. Compare missing paths with your dated Art backup before reconnecting them. Keep newer files safe.

If Studio reports an interrupted change, close other editors and use **Check and recover**. If recovery stops, keep the files, backups and Studio’s local recovery information together for inspection. Avoid retrying a deletion or changing files manually.

## Import artwork from ChatGPT

1. Open **Assets → Art Folders** and choose the parent folder. For a new wall package, that’s **Environment → Boundaries**.
2. Drop your ZIP onto Art Folders or choose **Import ZIP**. Check the pictures, file counts and destination. **Choose folder** lets you browse, return to the last destination or create a folder.
3. Choose **Import**. Studio opens the new package. If it already exists, open it or choose **Import as a new version**. For example, `Wall_2.11.1_V2` becomes `Wall_2.11.1_V3`. Studio keeps the earlier version intact.

**New folder** creates and opens an empty folder. **Upload files** adds individual files together. If your model relies on textures or materials in subfolders, use a ZIP that preserves their paths.

## Is a model already included?

Open **Assets → Environment → Dave’s Deckchair**. **3D model already included** means you can skip generation. Use **Preview model** to rotate the chair. The reference thumbnail is replaced by a model still after previewing. Expand **Original & working files** for Blender sources. **View Tripo references** reveals optional generation steps.

The chair has 8,992 triangles, within the starting furniture budget. Green means within budget, amber means above it and red starts at twice the maximum by default. A lower count is fine if the details still look right. Grey means Studio needs a target or cannot verify the count. Check the model visually before deciding.

**Edit budget** or **Edit recommendations** changes the current package. Choose **Project defaults** in that editor to change a category’s starting budget, texture size or warning threshold. Avoid overwriting a master when following **How to export from Tripo**. You can share the [optional TRIPO.json example](TRIPO.json) and [schema](TRIPO_SCHEMA.md) with ChatGPT.

## From reference artwork to a finished model

1. Open **Dave’s Campervan** in **Recently added** or **Environment → Vehicles**. Choose **Overview** if you’re in **Files & folders**. Studio remembers this choice for each package.
2. Check the labels, then choose **Download 4 images for Tripo**. The count varies with the available images. Check your browser’s downloads. If any are missing, use the download icon on each card or **Download ZIP** and extract it. **Select images** lets you choose a smaller set.
3. Choose **Open Tripo**. Choose Multi-view in Tripo and upload the matching images. Studio sends nothing automatically. If you’re building in Blender, skip Tripo and copy the Codex instructions whenever you need them.
4. Drag your finished model into the upload area or choose **Upload 3D model**. Review the name and **Source** destination, then choose **Upload**. Choose **Upload new version** and use a new name to keep the original safe.
5. Choose **Preview model** for compatible static GLBs. Use **More → Add screenshots** for game captures. Expand **Artwork & comparison** to see extra views and compare images.

## Hand off a package

Under **Your 3D model**, choose a version and select **Use this model for Codex**. Browsing alternatives leaves your preferred version unchanged. Check the name in **Prepare for Codex**, then copy the instructions. If the file moved, select a replacement first. Without a preference, you can copy the artwork instructions for a new Blender build.

**View Codex instructions** displays the package’s Markdown. **Copy instructions for Codex** adds the verified location on this computer. Check the text before pasting it into Game Codex. Use **Copy original Markdown** in the viewer for just the file contents. Keep the local path private. Studio never runs instructions from a package.

**More → View artwork guide** opens `ARTWORK_GUIDE.md`. Only choose **Use as Studio artwork guide** for general creative guidance you want to reuse. Read the original text, check for asset-specific tasks or private information and confirm. The package stays unchanged.

In **Handoff**, choose **Refresh documents** and **Download all three documents**. Extract the ZIP, attach all three Markdown files to a new ChatGPT chat and paste the starting message. Studio supplies general artwork standards when no custom guide is saved. Choose **Set up artwork guide** to customise them or **Review or edit guide** to reuse a saved version. The full export also contains your selected guide as project reference.

## Limits and recovery

- ZIP up to 500 MiB, 1,000 entries and 2 GiB unpacked. Uploads also allow 1,000 files and 2 GiB total. Use standard, unencrypted ZIPs. Keep scripts and other archives out of artwork packages.
- Images up to 24 MiB each, Markdown and text up to 2 MiB, GLTF and MTL up to 64 MiB. Most other production files, including GLB and Blender projects, can be up to 1 GiB. The interactive GLB viewer still has a 64 MiB limit.
- The Studio backup includes production associations, package locations, model preferences, recommendation settings and selected guide history. **Back up the whole Art folder separately** for original artwork, documents and models.

## Already extracted a ZIP?

1. Open **Assets → Art Folders**. Choose **Art** in the breadcrumbs for the top level. **More → Open in Explorer** is available if you prefer to work directly on disk.
2. Return to Studio. Look in **Recently added** or search by filename or folder name. Use **More → Refresh** if a copy is still finishing.
3. For the wall, choose **Environment → Boundaries → Wall_2.11.1_V2**. Open a thumbnail, use the arrow keys to compare images, then press Escape. The three dots include path and folder actions.
4. In **Files & folders**, tick the pictures or choose **Select all images** in a folder. Choose **Download selected ZIP** or **Download original** for one picture. Extract the downloaded ZIP before choosing images in Tripo. Save your finished model back in Art. Open a compatible GLB to inspect it.
5. If the package includes `CODEX.md`, choose **View Codex instructions → Copy instructions for Codex**. Review the text before pasting it. Studio never runs these instructions.

Use **More → Show technical files** for texture maps and supporting files. Older files are searchable from day one. **Recently added** starts with the next new paths Studio discovers.

## When you want to track production

Look under a file’s three dots for **View asset** or **More → Add to Asset Library**. The folder action offers eligible unlinked pictures and models together. Review possible matches, choose an existing record or a distinct name for a new one, tick the files and preview the changes. Only the final button saves the association.

Open **Assets → Asset Library**. Choose a count, a category or a search term. **Clear filters** brings everything back. List and Gallery remember your choice in this browser. An asset can be in the game and still need your review.

## From idea to model

1. Choose **Add asset**, enter a name and choose **Add asset** again. Category, description and notes can wait.
2. Drop your original ChatGPT images into **Reference artwork** or choose files, then select **Upload references**. During creation, saving the asset uploads them too. Studio shows the destination in Art. Keep each image under 24 MB and the batch under 60 MB.
3. Open a picture to zoom or step through the set. Use **Set as cover** for your favourite. Open the three dots under a thumbnail for secondary actions. **Edit image details** lets you label front, rear and side views. **Remove from this asset** keeps the original file.
4. Choose **Download reference** or select several pictures and **Download selected ZIP**. Unzip them and choose the pictures yourself in Tripo. Studio sends nothing to Tripo or ChatGPT.
5. Save the resulting model in the asset’s Art folder, ideally in **Source** beside **References**. Keep original and working versions separate. For a new asset without pictures, create a clearly named folder in Art and give the model a matching name.
6. For advanced matching, choose **More options → Advanced asset management → Review file associations**. Search or filter by folder. Expand groups to see files. Select an existing asset, create a distinct new one or ignore the suggestion. Check proposed matches before applying. A second scan skips linked files.

## Review the result

Open **3D models and production files** and expand a file to see its location and available actions. Compatible static GLBs have a preview. Drag to orbit. **Compare images** can show two or three views, including related versions.

After you test in Godot with F5, save your screenshots and drop them into **In-game screenshots**. Choose **Upload screenshots**. You can record lighting, date, development stage and notes later.

Choose **Approve appearance** for the version you inspected, select any relevant screenshots and confirm. **Needs changes** records feedback and offers a separate task. On an approved asset choose **Review again** to record another approval. Earlier reviews remain available. Choosing a preferred variant does not approve it.

## Planning and recovery

**Planning list** holds earlier suggestions without production evidence. Look for possible matches before adding one to production. Keep it for later or archive it if you like. Archived assets can be restored through **Archive → Archived records**.

**Check files** checks the recorded locations. If Art moved, reconnect it as a real folder called **Art** next to Studio, with the same subfolders. Check again. Use **Review file associations** to review changed paths.

**Make two backups.** Download the Studio ZIP from [Backup & Recovery](BACKUP_AND_RECOVERY.md) for the catalogue, reviews and associations. Separately copy the entire Art folder to dated storage on a different drive and verify the copy. Back up Game separately too. **Export artwork backup** on an asset saves that asset’s pictures and a file list with checksums. It excludes models and working files. Restoring Studio does not restore external files.

See [Run Studio](RUN_STUDIO.md) for launch and recovery instructions.
