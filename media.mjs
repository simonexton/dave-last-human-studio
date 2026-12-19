import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { zipSync } from "fflate";
import { z } from "zod";
import { safe, hash, atomic, readRecords } from "./scripts/library.mjs";
import {
  categoryOf,
  filesFor,
  isPicture,
  role,
  modelPath,
  imagePath,
  nameOf,
} from "./ui/catalog.mjs";

const allowed =
  /\.(png|webp|jpe?g|glb|gltf|obj|fbx|blend|tres|tscn|mp3|ogg|wav|flac|svg|gdshader|gd|anim|res|bin)$/i;
const banned =
  /^(node_modules|scratch|temp|tmp|cache|caches|tests?|thumbnails?|backups?|generated|dist|build|__pycache__|scripts|legacy|\.?.*~)$/i;
function part(s) {
  return (
    /^[\p{L}\p{M}\p{N}_ ()’'.,&+!-]+$/u.test(s) &&
    !s.startsWith(".") &&
    !/[. ]$/.test(s) &&
    !banned.test(s) &&
    !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s)
  );
}
const valid = (p) =>
  typeof p === "string" &&
  /^(Art|Game)\//.test(p) &&
  allowed.test(p) &&
  p.split("/").every(part);
export const portable = z.string().refine(valid);
const note = z.string().max(8000).optional();
export const assetSchema = {
  assetDescription: z.string().optional(),
  catalogued: z.string().optional(),
  assetCategory: z.string().trim().min(1).max(80).optional(),
  assetNotes: note,
  tags: z.array(z.string()).optional(),
  variantGroup: note,
  preferred: z.boolean().optional(),
  displayName: note,
  production: z.boolean().optional(),
  reviewReady: z.boolean().optional(),
  media: z
    .array(
      z
        .object({
          path: portable,
          role: z.string(),
          caption: note,
          type: note,
          source: note,
          lighting: note,
          stage: note,
          reviewNotes: note,
          captured: note,
          uploaded: note,
          original: note,
          sha256: note,
        })
        .passthrough(),
    )
    .optional(),
  cover: z.union([portable, z.literal("")]).optional(),
  unlinked: z.array(portable).optional(),
  missingFiles: z.array(portable).optional(),
  modelChanged: z.boolean().optional(),
  appearanceReviews: z
    .array(
      z
        .object({
          result: z.enum(["Approved", "Needs changes"]),
          notes: note,
          reviewer: note,
          date: note,
          version: note,
          digest: note,
          screenshots: z.array(portable).optional(),
        })
        .passthrough(),
    )
    .optional(),
};
const folder = (root, repo) => path.resolve(root, "..", repo);
export function verify(p) {
  const st = fs.lstatSync(p, { throwIfNoEntry: false });
  if (
    st &&
    (st.isSymbolicLink() || path.relative(p, fs.realpathSync.native(p)) !== "")
  )
    throw Error("Unsafe link refused");
  return st;
}
function resolveFile(root, p) {
  if (!valid(p)) throw Error("Unsupported file path");
  const [repo, ...parts] = p.split("/");
  let current = folder(root, repo);
  if (!verify(current)?.isDirectory()) throw Error(repo + " unavailable");
  for (const segment of parts) {
    current = path.join(current, segment);
    if (!verify(current)) throw Error("Missing");
  }
  const st = fs.statSync(current);
  if (!st.isFile() || st.nlink > 1) throw Error("Unsafe file");
  return {
    file: current,
    size: st.size,
    modified: st.mtime.toISOString(),
    key: hash([p, st.size, st.mtimeMs, st.ctimeMs].join("|")),
  };
}
function info(root, p) {
  try {
    const { file, ...data } = resolveFile(root, p);
    return {
      ...data,
      status: "Available",
      ...(/\.glb$/i.test(p) &&
      fs.existsSync(safe(root, ".local/thumbs/model-" + data.key + ".webp"))
        ? { preview: true }
        : {}),
    };
  } catch (e) {
    return { status: e.code ? "Unavailable" : e.message };
  }
}
const hashes = new Map();
async function fingerprint(root, p, force = false) {
  const { file, key } = resolveFile(root, p);
  if (!force && hashes.has(key)) return hashes.get(key);
  const sum = createHash("sha256");
  for await (const block of fs.createReadStream(file)) sum.update(block);
  const digest = sum.digest("hex");
  if (hashes.size > 4096) hashes.clear();
  hashes.set(key, digest);
  return digest;
}
export async function modelDigest(root, r, force = false) {
  const paths = filesFor(r)
    .filter(
      (f) =>
        modelPath.test(f.path) &&
        f.role !== "Animation" &&
        !/\/History\//i.test(f.path),
    )
    .map((f) => f.path);
  const runtime = paths.filter((p) => p.startsWith("Game/"));
  const result = [];
  for (const p of runtime.length ? runtime : paths)
    result.push(await fingerprint(root, p, force));
  return hash([...new Set(result)].sort().join("|"));
}
export async function checkFiles(root, records, force = false) {
  const files = {},
    assets = {};
  for (const r of records.filter((r) => r.kind === "asset")) {
    const missing = [];
    for (const f of filesFor(r)) {
      const m = (files[f.path] ??= info(root, f.path));
      if (
        m.status === "Missing" &&
        (f.verified || f.sha256 || r.verifiedPaths?.includes(f.path))
      )
        missing.push(f.path);
    }
    const approval = r.appearanceReviews?.at(-1);
    const data = { missing };
    if (approval?.result === "Approved" && approval.digest) {
      try {
        data.changed = approval.digest !== (await modelDigest(root, r, force));
      } catch {
        data.unverified = true;
      }
    }
    assets[r.id] = data;
  }
  return { assets, files };
}
const max = 24 * 1024 * 1024;
export async function derivative(root, bytes, ext, key) {
  const img = sharp(bytes, { limitInputPixels: 48000000, failOn: "warning" });
  const { width, height, format, pages } = await img.metadata();
  if (
    format !== ext.toLowerCase().replace("jpg", "jpeg") ||
    !width ||
    !height ||
    width > 12000 ||
    height > 12000 ||
    pages > 1
  )
    throw Error("Invalid image format or dimensions");
  const thumb = await img
    .rotate()
    .resize(600, 450, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  fs.mkdirSync(safe(root, ".local/thumbs"), { recursive: true });
  atomic(root, ".local/thumbs/" + key + ".webp", thumb);
}
export async function thumbnail(root, p) {
  if (!imagePath.test(p)) throw Error("Expected image");
  const { file, key, size } = resolveFile(root, p);
  if (size > max) throw Error("Image too large");
  const out = safe(root, ".local/thumbs/" + key + ".webp");
  if (!fs.existsSync(out))
    await derivative(
      root,
      fs.readFileSync(file),
      path.extname(p).slice(1),
      key,
    );
  return out;
}
const slug = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 46) || "asset";
export function destination(root, r) {
  const previous = r.media?.find(
    (f) =>
      f.uploaded &&
      f.path.startsWith("Art/Studio Uploads/") &&
      f.path.split("/").length === 6 &&
      f.path.split("/")[3].endsWith("-" + r.id),
  );
  if (previous && valid(previous.path))
    return previous.path.split("/").slice(0, 4).join("/");
  const primary = r.artPath;
  if (primary && info(root, "Art/" + primary).status === "Available") {
    const match = primary.match(
      /^((?:Characters|Tools)\/[^/]+|Environment\/Trees\/[^/]+|Environment\/(?!Trees\/)[^/]+)\//,
    );
    if (match && match[1].split("/").every(part)) return "Art/" + match[1];
  }
  return (
    "Art/Studio Uploads/" +
    slug(categoryOf(r)) +
    "/" +
    slug(r.title) +
    "-" +
    r.id
  );
}
function ensureFolder(root, dir) {
  let current = folder(root, "Art");
  if (!verify(current)?.isDirectory())
    throw Error(
      "Art unavailable. Reconnect the Art folder beside Studio and retry. Your draft is still here.",
    );
  for (const name of dir.split("/").slice(1)) {
    if (!part(name)) throw Error("Invalid upload folder");
    current = path.join(current, name);
    if (!verify(current)) fs.mkdirSync(current, { recursive: false });
    if (!verify(current)?.isDirectory()) throw Error("Unsafe upload folder");
  }
  return current;
}
export async function upload(root, record, old, uploads) {
  if (
    record.kind !== "asset" ||
    !Array.isArray(uploads) ||
    !uploads.length ||
    uploads.length > 30
  )
    throw Error("Select up to 30 images");
  const dir = destination(root, old || { ...record, artPath: undefined });
  const batch = [],
    seen = new Set();
  for (const f of filesFor(record).filter(isPicture)) {
    if (info(root, f.path).status === "Available")
      seen.add(await fingerprint(root, f.path));
  }
  let totalSize = 0;
  for (const { name, data, role: kind } of uploads) {
    if (
      typeof name !== "string" ||
      !imagePath.test(name) ||
      !part(name) ||
      name.length > 200 ||
      typeof data !== "string" ||
      !["Reference", "Screenshot"].includes(kind)
    )
      throw Error("Choose PNG, JPG or WEBP images with simple filenames");
    const bytes = Buffer.from(data, "base64"),
      digest = hash(bytes);
    if (!bytes.length || bytes.length > max)
      throw Error("Each image must be under 24 MB");
    if ((totalSize += bytes.length) > 60 * 1024 * 1024)
      throw Error("Choose a batch of up to 60 MB.");
    if (seen.has(digest))
      throw Error(
        "Duplicate image · " + name + ". Remove the duplicate and try again.",
      );
    seen.add(digest);
    const ext = path.extname(name).slice(1).toLowerCase();
    try {
      await derivative(root, bytes, ext, digest);
    } catch {
      throw Error(
        "Cannot read " +
          name +
          ". Check format, extension and image dimensions.",
      );
    }
    batch.push({ name, bytes, digest, kind, ext });
  }
  const media = [...(record.media || [])];
  for (const { name, bytes, digest, kind, ext } of batch) {
    const sub =
      dir + "/" + (kind === "Screenshot" ? "Screenshots" : "References");
    const target = ensureFolder(root, sub);
    const stem = slug(path.parse(name).name);
    let base = "studio_" + stem + "_" + digest.slice(0, 12) + "." + ext;
    const temp = path.join(target, ".studio-" + randomUUID() + ".part");
    if (verify(path.join(target, base))) {
      if ((await fingerprint(root, sub + "/" + base)) !== digest)
        base = "studio_" + randomUUID() + "." + ext;
    }
    if (!verify(path.join(target, base))) {
      const fd = fs.openSync(temp, "wx");
      try {
        try {
          fs.writeFileSync(fd, bytes);
          fs.fsyncSync(fd);
        } finally {
          fs.closeSync(fd);
        }
        ensureFolder(root, sub);
        fs.linkSync(temp, path.join(target, base));
      } finally {
        fs.unlinkSync(temp);
      }
    }
    const p = sub + "/" + base;
    if ((await fingerprint(root, p, true)) !== digest)
      throw Error("Image verification failed");
    media.push({
      path: p,
      original: name,
      role: kind,
      uploaded: new Date().toISOString(),
      sha256: digest,
      verified: true,
    });
  }
  record.media = media;
  record.unlinked = (record.unlinked || []).filter(
    (p) => !media.some((f) => f.path === p),
  );
}
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function discover(root, records) {
  const rows = records.filter((r) => r.kind === "asset");
  const indexed = new Map(),
    owners = new Map(),
    matches = new Set(),
    found = [],
    offline = [];
  const owner = (key, id) => {
    if (!owners.has(key)) owners.set(key, new Set());
    owners.get(key).add(id);
  };
  for (const r of rows) {
    for (const f of filesFor(r)) {
      const key = f.path.toLowerCase();
      if (!indexed.has(key)) indexed.set(key, new Set());
      indexed.get(key).add(r.id);
      if (
        f.path.startsWith("Art/") &&
        !f.path.startsWith("Art/Studio Uploads/")
      ) {
        const pieces = f.path.split("/");
        if (pieces.length > 3)
          owner(pieces.slice(0, pieces[2] === "Trees" ? 4 : 3).join("/"), r.id);
      }
    }
    for (const key of [r.id.replace(/^asset-/, ""), r.title, nameOf(r)])
      owner(norm(key), r.id);
    for (const p of r.unlinked || [])
      if (!indexed.has(p.toLowerCase()))
        indexed.set(p.toLowerCase(), new Set());
  }
  let count = 0,
    limited = false;
  const groups = new Map();
  function walk(prefix, depth = 0) {
    if (depth > 12 || count > 24000) {
      limited = true;
      return;
    }
    const dir = path.resolve(root, "..", prefix);
    let entries;
    try {
      if (!verify(dir)?.isDirectory()) throw Error();
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      offline.push(prefix);
      return;
    }
    for (const d of entries) {
      if (++count > 24000) {
        limited = true;
        break;
      }
      if (!part(d.name) || d.isSymbolicLink() || /^history$/i.test(d.name))
        continue;
      const p = prefix + "/" + d.name;
      if (d.isDirectory()) {
        walk(p, depth + 1);
        continue;
      }
      if (
        !d.isFile() ||
        !allowed.test(p) ||
        /\.(gd|gdshader|bin)$/i.test(p) ||
        info(root, p).status !== "Available"
      )
        continue;
      found.push(p);
      const known = indexed.get(p.toLowerCase());
      if (known !== undefined) {
        for (const id of known) matches.add(id);
        continue;
      }
      const bits = p.split("/");
      const family = bits.slice(0, bits[2] === "Trees" ? 4 : 3).join("/");
      const stem = path
        .parse(p)
        .name.replace(
          /[_ -](front|rear|back|left|right|top|side|detail|normal|basecolor|metallic|roughness|rm)$/i,
          "",
        );
      const fromUploads = p.startsWith("Art/Studio Uploads/");
      const exact = fromUploads ? undefined : owners.get(norm(stem));
      const candidates = fromUploads
        ? undefined
        : exact ||
          owners.get(family) ||
          owners.get(norm(family.split("/").at(-1)));
      const id = candidates?.size === 1 ? [...candidates][0] : "";
      const key = fromUploads
        ? bits.slice(0, 4).join("/")
        : p.startsWith("Art/") && bits.length > 3
          ? family
          : path.dirname(p) + "/" + stem;
      const token = key + "|" + id;
      if (!groups.has(token))
        groups.set(token, {
          name: (p.startsWith("Art/") && bits.length > 3
            ? family.split("/").at(-1)
            : stem
          ).replaceAll("_", " "),
          id,
          paths: [],
          confident:
            !!id &&
            !rows.find((r) => r.id === id)?.archived &&
            !!(exact || owners.get(family)),
        });
      groups.get(token).paths.push(p);
    }
  }
  walk("Art");
  walk("Game");
  return {
    groups: [...groups.values()],
    matched: matches.size,
    offline,
    limited,
    models: found.filter((p) => modelPath.test(p) && role(p) !== "Animation")
      .length,
    references: found.filter((p) => role(p) === "Reference").length,
    total: found.length,
    unavailable: rows
      .flatMap(filesFor)
      .filter((f) => info(root, f.path).status !== "Available").length,
  };
}
export function mediaRoutes(app, root) {
  app.get("/catalog", async (req, res) => {
    const rows = readRecords(root);
    const state = await checkFiles(root, rows, req.query.force === "1");
    res.json({
      ...state,
      destinations: Object.fromEntries(
        rows
          .filter((r) => r.kind === "asset")
          .map((r) => [r.id, destination(root, r)]),
      ),
    });
  });
  app.get("/discover", (_, res) => res.json(discover(root, readRecords(root))));
  app.get("/media", async (req, res) => {
    const { id, p, mode } = req.query;
    if (typeof id !== "string" || !/^[a-z0-9-]{1,100}$/.test(id))
      return res.sendStatus(404);
    const r = JSON.parse(
      fs.readFileSync(safe(root, "records/" + id + ".json"), "utf8"),
    );
    if (r.kind !== "asset" || r.id !== id) return res.sendStatus(404);
    const f = r && filesFor(r).find((f) => f.path === p);
    if (!f) return res.sendStatus(404);
    const { file } = resolveFile(root, p);
    if (mode === "download")
      return res.download(file, f.original || path.basename(p), {
        dotfiles: "allow",
      });
    if (mode === "model" && /\.glb$/i.test(p))
      return res.sendFile(
        safe(root, ".local/thumbs/model-" + resolveFile(root, p).key + ".webp"),
        { dotfiles: "allow" },
      );
    if (!isPicture(f)) return res.sendStatus(404);
    res.set("Cache-Control", "private, max-age=300");
    res.sendFile(mode === "thumb" ? await thumbnail(root, p) : file, {
      dotfiles: "allow",
    });
  });
  app.post("/folder", async (req, res) => {
    const { id, p } = req.body;
    const row = readRecords(root).find(
      (r) => r.kind === "asset" && r.id === id,
    );
    if (!row || !filesFor(row).some((f) => f.path === p))
      return res.sendStatus(404);
    const dir = path.dirname(resolveFile(root, p).file);
    if (process.platform !== "win32")
      throw Error("Copy the file location on this system.");
    await new Promise((resolve, reject) => {
      const child = spawn(
        path.join(process.env.SystemRoot, "explorer.exe"),
        [dir],
        { shell: false, windowsHide: true, stdio: "ignore" },
      );
      child.once("error", reject);
      child.once("spawn", () => {
        child.unref();
        resolve();
      });
    });
    res.json({ ok: true });
  });
  app.post("/artwork", (req, res) => {
    const { id, paths } = req.body;
    const row = readRecords(root).find(
      (r) => r.id === id && r.kind === "asset",
    );
    if (!row || !Array.isArray(paths) || !paths.length)
      throw Error("Select artwork");
    const entries = {},
      manifest = [];
    let total = 0;
    for (const f of filesFor(row).filter(
      (f) => paths.includes(f.path) && isPicture(f),
    )) {
      const { file, size } = resolveFile(root, f.path);
      if ((total += size) > 128 * 1024 * 1024)
        throw Error("Choose a smaller selection (128 MB maximum)");
      const data = fs.readFileSync(file),
        ext = path.extname(file);
      const stem =
        slug(nameOf(row)) +
        "_" +
        slug(f.type || path.parse(f.original || file).name);
      let entry = stem + ext,
        n = 1;
      while (entries[entry]) entry = stem + "_" + ++n + ext;
      entries[entry] = data;
      manifest.push({ ...f, entry, sha256: hash(data) });
    }
    if (manifest.length !== paths.length) throw Error("Image unavailable");
    entries["manifest.json"] = Buffer.from(
      JSON.stringify({ id, manifest }, null, 2),
    );
    res
      .attachment(slug(nameOf(row)) + ".zip")
      .send(Buffer.from(zipSync(entries, { level: 0 })));
  });
}
