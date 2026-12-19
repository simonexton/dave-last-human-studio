import { productionRoutes } from "./production-routes.mjs";
import { artwork } from "./scripts/art-settings.mjs";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { zipSync } from "fflate";
import { atomic, safe, hash } from "./scripts/library.mjs";
import { verify, derivative, portable } from "./media.mjs";
import { filesFor, nameOf, role, imagePath, modelPath } from "./ui/catalog.mjs";

const doc = /\.(md|markdown|txt|pdf)$/i;
const support = /\.(mtl|bin|import|tres|res|json|csv|sha256)$/i;
const allowed = (p) =>
  imagePath.test(p) || modelPath.test(p) || doc.test(p) || support.test(p);
export function segment(s) {
  return (
    !!s &&
    !/^[.~]|[<>:"/\\|?*\x00-\x1f]|[. ~]$|^(?:con|aux|prn|nul|com[0-9¹²³]|lpt[0-9¹²³]) *(?:\.|$)|^(?:node_modules|temp|tmp|cache|caches|__pycache__|thumbnails?|__MACOSX)$/i.test(
      s,
    )
  );
}
export function resolve(root, p, dir = false) {
  if (typeof p !== "string") throw Error("Expected Art path");
  const [start, ...parts] = p.split("/");
  if (start !== "Art" || !parts.every(segment) || (!dir && !allowed(p)))
    throw Error("Unsupported Art path");
  let file = path.resolve(root, "..", "Art");
  let st = verify(file);
  if (!st?.isDirectory())
    throw Error("Art unavailable. Check the folder beside Studio.");
  for (const s of parts) {
    file = path.join(file, s);
    st = verify(file);
    if (!st) throw Error("Item unavailable. Refresh Art Folders.");
  }
  if (dir ? !st.isDirectory() : !st.isFile() || st.nlink !== 1)
    throw Error("Invalid Art item");
  return { file, st };
}
function item(p, st) {
  const image = imagePath.test(p),
    model = modelPath.test(p);
  const texture =
    image &&
    role(p) === "Texture" &&
    !/concept|reference|screenshot/i.test(path.basename(p));
  const kind = st.isDirectory()
    ? "Folder"
    : image
      ? texture
        ? "Texture"
        : role(p) === "Screenshot"
          ? "Screenshot"
          : "Reference image"
      : model
        ? /\.blend$/i.test(p)
          ? "Blender project"
          : "3D model"
        : doc.test(p)
          ? "Document"
          : "Supporting file";
  return {
    path: p,
    kind,
    size: st.size,
    key: hash([p, st.size, st.mtimeMs, st.ctimeMs].join("|")),
    linkable:
      !st.isDirectory() && (image || model) && portable.safeParse(p).success,
  };
}

// Only re-enumerate changed directories and the open folder. Never read a model here.
function indexer(root) {
  const cache = new Map(),
    index = ".local/art-index.json";
  let seen;
  return (current, refresh) => {
    resolve(root, "Art", true);
    if (refresh) seen = undefined;
    if (!seen && fs.existsSync(safe(root, index))) {
      try {
        seen = new Map(JSON.parse(fs.readFileSync(safe(root, index), "utf8")));
      } catch (e) {
        if (e.code) throw e;
      }
    }
    const now = Date.now(),
      items = [],
      live = new Set(),
      next = new Map(seen);
    function walk(p, file) {
      const st = verify(file);
      if (!st?.isDirectory()) throw Error("Missing directory");
      live.add(p);
      let listing = cache.get(p);
      if (
        refresh ||
        current === p ||
        (p.startsWith(current + "/") &&
          current !== "Art" &&
          listing?.entries.some((v) => /\.glb$/i.test(v.path))) ||
        !listing ||
        listing.stamp !== st.mtimeMs ||
        listing.retry
      ) {
        listing = { stamp: st.mtimeMs, entries: [], retry: false };
        for (const d of fs.readdirSync(file, { withFileTypes: true })) {
          if (
            !segment(d.name) ||
            d.isSymbolicLink() ||
            !(d.isDirectory() || (d.isFile() && allowed(d.name)))
          )
            continue;
          const full = p + "/" + d.name;
          try {
            const stat = verify(path.join(file, d.name));
            if (
              !stat ||
              stat.isDirectory() !== d.isDirectory() ||
              (!d.isDirectory() && (!stat.isFile() || stat.nlink > 1))
            )
              continue;
            const entry = item(full, stat);
            if (/\.glb$/i.test(full))
              entry.preview = fs.existsSync(
                safe(root, ".local/thumbs/model-" + entry.key + ".webp"),
              );
            if (!d.isDirectory() && Date.now() - stat.ctimeMs < 8000)
              listing.retry = true;
            listing.entries.push(entry);
          } catch (e) {
            if (e.code) listing.retry = true;
          }
        }
        cache.set(p, listing);
      }
      for (const v of listing.entries) {
        if (v.kind === "Folder") {
          try {
            walk(v.path, path.join(file, path.basename(v.path)));
          } catch {
            listing.retry = true;
            continue;
          }
        }
        if (!next.has(v.path)) next.set(v.path, seen ? now : 0);
        items.push({ ...v, added: next.get(v.path) });
      }
    }
    walk("Art", path.resolve(root, "..", "Art"));
    for (const key of cache.keys()) if (!live.has(key)) cache.delete(key);
    if (!seen || next.size !== seen.size) {
      fs.mkdirSync(safe(root, ".local"), { recursive: true });
      atomic(root, index, JSON.stringify([...next]));
      seen = next;
    }
    return items;
  };
}
export function validateAssociation(root, before, rows) {
  const assets = before.filter((r) => r.kind === "asset"),
    row = rows[0],
    old = assets.find((r) => r.id === row.id);
  const normalize = (s) =>
    s
      .toLowerCase()
      .replace(/[\s_-]+/g, " ")
      .trim();
  if (
    rows.length !== 1 ||
    row.kind !== "asset" ||
    (!old && before.some((r) => r.id === row.id))
  )
    throw Error("Invalid asset");
  if (
    !old &&
    assets.some((r) =>
      [nameOf(r), r.title].some((n) => normalize(n) === normalize(row.title)),
    )
  )
    throw Error("Asset already exists. Link to its record.");
  const used = new Set(
    assets.flatMap((r) => filesFor(r).map((f) => f.path.toLowerCase())),
  );
  const additions = (row.media || []).filter(
    (f) => !old?.media?.some((m) => m.path === f.path),
  );
  if (!additions.length) throw Error("Select a new file");
  for (const { path: p } of additions) {
    if (!item(p, resolve(root, p).st).linkable || used.has(p.toLowerCase()))
      throw Error("File unavailable or already linked");
    used.add(p.toLowerCase());
  }
}
export function artRoutes(app, root) {
  const list = indexer(root);
  productionRoutes(app, root, resolve);
  app.get("/art", (req, res) => {
    const dir = req.query.folder;
    if (
      dir !== undefined &&
      (typeof dir !== "string" ||
        dir.split("/")[0] !== "Art" ||
        !dir.split("/").every(segment))
    )
      throw Error("Invalid folder");
    const items = list(dir, req.query.refresh === "1");
    const state = artwork(root);
    const packages = new Set(state.packages);
    const m = state.management;
    const archived = new Set(m?.archived),
      current = new Set(m?.current),
      created = new Set(m?.created);
    for (const item of items) {
      if (archived.has(item.path)) item.archived = true;
      if (current.has(item.path)) item.current = true;
      if (created.has(item.path)) item.created = true;
    }
    for (const v of items)
      if (v.kind === "Folder") {
        if (packages.has(v.path)) v.package = true;
        if (state.production?.[v.path]?.preferred) v.preferred = true;
      }
    const version = hash(JSON.stringify(items));
    res.json(req.query.version === version ? { version } : { version, items });
  });
  app.get("/art/file", async (req, res) => {
    const { path: p, mode } = req.query;
    const { file, st } = resolve(root, p);
    const { key } = item(p, st);
    if (mode === "download")
      return res.download(file, path.basename(file), { dotfiles: "allow" });
    if (
      mode === "text" &&
      (/\.(md|txt|markdown)$/i.test(p) || p.endsWith("/TRIPO.json")) &&
      st.size <= 2 * 1024 * 1024
    )
      return res.json({ text: fs.readFileSync(file, "utf8") });
    if (mode === "thumb") {
      const model = /\.glb$/i.test(p);
      if (!model && !imagePath.test(p)) throw Error("No thumbnail");
      const out = safe(
        root,
        ".local/thumbs/" + (model ? "model-" : "") + key + ".webp",
      );
      if (!fs.existsSync(out)) {
        if (model || !st.size || st.size > 24 * 1024 * 1024)
          throw Error("Preview unavailable");
        await derivative(
          root,
          fs.readFileSync(file),
          path.extname(p).slice(1),
          key,
        );
      }
      if (verify(out)?.nlink !== 1) throw Error("Invalid thumbnail");
      return res.sendFile(path.resolve(out), { dotfiles: "allow" });
    }
    if (mode === "full" && imagePath.test(p))
      return res.sendFile(file, { dotfiles: "allow" });
    throw Error("Unsupported preview");
  });
  app.post("/art/path", async (req, res) => {
    const { path: p, folder, open } = req.body;
    const { file } = resolve(root, p, folder === true);
    if (open) {
      if (folder !== true || process.platform !== "win32")
        throw Error("Explorer unavailable");
      await new Promise((ok, fail) =>
        spawn(path.join(process.env.SystemRoot, "explorer.exe"), [file], {
          shell: false,
          stdio: "ignore",
        })
          .once("spawn", ok)
          .once("error", fail),
      );
      return res.json({ ok: true });
    }
    res.json({ path: file });
  });
  app.post("/art/zip", (req, res) => {
    const { paths } = req.body;
    if (!Array.isArray(paths) || !paths.length || paths.length > 500)
      throw Error("Choose up to 500 images");
    const data = Object.create(null);
    let total = 0;
    for (const p of paths) {
      const { file, st } = resolve(root, p);
      if (
        !imagePath.test(p) ||
        path.dirname(p) !== path.dirname(paths[0]) ||
        !st.size ||
        (total += st.size) > 128 * 1024 * 1024
      )
        throw Error("Select up to 128 MB of images from one folder");
      data[path.basename(file)] = fs.readFileSync(file);
    }
    res
      .attachment("Artwork.zip")
      .send(Buffer.from(zipSync(data, { level: 0 })));
  });
}
