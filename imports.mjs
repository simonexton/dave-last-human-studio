import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { crc32 } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import yauzl from "yauzl";
import sharp from "sharp";
import { segment, resolve } from "./art.mjs";
import { verify } from "./media.mjs";
import { safe } from "./scripts/library.mjs";
import { artwork, saveArtwork } from "./scripts/art-settings.mjs";
import { imagePath } from "./ui/catalog.mjs";
import {
  accepted,
  limit,
  MiB,
  validateFile,
  InputError,
  requireInput as check,
} from "./production-files.mjs";

export const limits = {
  zip: 500 * MiB,
  total: 2048 * MiB,
  count: 1000,
  ratio: 200,
};
const key = (s) => s.normalize("NFC").toUpperCase();
export function component(name) {
  check(
    typeof name === "string" &&
      !name.includes("/") &&
      segment(name) &&
      name === name.trim() &&
      name.length <= 180 &&
      !/^(conin\$|conout\$|clock\$)(\.|$)|[\u202a-\u202e\u2066-\u2069\ufffd]/i.test(
        name,
      ),
    "Choose a valid Windows name without reserved characters or paths.",
  );
  return name;
}
function inventory() {
  let total = 0;
  const names = new Map();
  return (name, size, dir = false) => {
    check(
      typeof name === "string" &&
        name.length <= 800 &&
        name.split("/").length <= 24,
      "The folder structure is too deep.",
    );
    const parts = name.split("/");
    for (let i = 0; i < parts.length; i++) {
      component(parts[i]);
      const p = parts.slice(0, i + 1).join("/"),
        old = names.get(key(p)),
        last = i === parts.length - 1;
      check(
        !old ||
          (old.name === p && old.dir && (!last || (dir && !old.explicit))),
        "Conflicting or duplicate name. Check " + p,
      );
      names.set(key(p), {
        name: p,
        dir: !last || dir,
        explicit: last || old?.explicit,
      });
    }
    if (dir) return;
    check(
      accepted.test(name) || /(^|\/)TRIPO\.json$/.test(name),
      "Unsupported file. Remove " + name + " and try again.",
    );
    check(
      Number.isSafeInteger(size) && size > 0 && size <= limit(name),
      "Empty or oversized file. Check " + name,
    );
    check((total += size) <= limits.total, "Choose up to 2 GiB in total.");
  };
}
async function openZip(job) {
  const zip = await yauzl.openPromise(job.zip, {
    strictFileNames: true,
    autoClose: false,
    validateEntrySizes: true,
  });
  try {
    check(
      zip.entryCount > 0 && zip.entryCount <= limits.count,
      "Use a ZIP with 1–1,000 entries.",
    );
    const add = inventory(),
      files = [],
      dirs = [],
      ranges = [];
    for await (const e of zip.eachEntry()) {
      const p = e.fileName,
        dir = p.endsWith("/"),
        mode = (e.externalFileAttributes >>> 16) & 0xf000;
      check(
        !(e.generalPurposeBitFlag & 65),
        "Encrypted ZIPs are not supported. Save an unencrypted copy.",
      );
      check(
        [0, 8].includes(e.compressionMethod) &&
          (!mode || mode === (dir ? 0x4000 : 0x8000)) &&
          !(e.externalFileAttributes & 0x408) &&
          !(e.externalFileAttributes & 16 && !dir),
        "Links, special entries and unsupported ZIP methods are not allowed.",
      );
      const local = await zip.readLocalFileHeaderPromise(e);
      check(
        local.fileName.equals(e.fileNameRaw) &&
          local.generalPurposeBitFlag === e.generalPurposeBitFlag &&
          local.compressionMethod === e.compressionMethod,
        "Conflicting ZIP headers.",
      );
      for (const extra of [
        ...e.extraFields,
        ...yauzl.parseExtraFields(local.extraField),
      ])
        check(
          [0x5455, 0x7875, 0x000a, 0x0001, 0x5855].includes(extra.id),
          "Unsupported ZIP metadata. Save a standard ZIP without links.",
        );
      check(
        e.generalPurposeBitFlag & 8 ||
          (local.crc32 === e.crc32 &&
            [e.uncompressedSize, 0xffffffff].includes(local.uncompressedSize) &&
            [e.compressedSize, 0xffffffff].includes(local.compressedSize)),
        "Inconsistent ZIP sizes or checksum.",
      );
      const end = local.fileDataStart + e.compressedSize;
      check(
        !ranges.some(([a, b]) => a < end && b > e.relativeOffsetOfLocalHeader),
        "Overlapping ZIP entries.",
      );
      ranges.push([e.relativeOffsetOfLocalHeader, end]);
      check(
        e.uncompressedSize <= limits.ratio * Math.max(1, e.compressedSize) &&
          (!dir || e.uncompressedSize === 0),
        "Excessive compression or invalid directory. Save a standard ZIP.",
      );
      const name = dir ? p.slice(0, -1) : p;
      check(
        !/[:\\\0]|(^|\/)\.{1,2}(\/|$)|^\/|\/\//.test(name),
        "Unsafe archive path.",
      );
      if (/(^|\/)(__MACOSX(\/|$)|\.DS_Store$|Thumbs\.db$)/i.test(name))
        continue;
      add(name, e.uncompressedSize, dir);
      if (dir) dirs.push(name);
      else files.push({ name, size: e.uncompressedSize, entry: e });
    }
    check(files.length, "This ZIP contains no supported files.");
    const first = files[0].name.split("/")[0];
    const wrapper =
      !/^(Design|Tripo|References|Source|Screenshots|Optimised)$/i.test(
        first,
      ) &&
      files.every((f) => f.name.startsWith(first + "/")) &&
      dirs.every((d) => d === first || d.startsWith(first + "/"))
        ? first
        : "";
    if (wrapper) for (const f of files) f.name = f.name.slice(first.length + 1);
    check(
      files.every((f) => !f.name.endsWith(".json") || f.name === "TRIPO.json"),
      "Place TRIPO.json at the package root.",
    );
    return {
      zip,
      files,
      wrapper,
      dirs: dirs
        .filter((d) => d !== wrapper)
        .map((d) => (wrapper ? d.slice(first.length + 1) : d)),
    };
  } catch (e) {
    zip.close();
    throw e;
  }
}
async function part(zip, f, mode) {
  const input = await zip.openReadStreamPromise(f.entry);
  let size = 0,
    crc = 0;
  const digest = createHash("sha256"),
    chunks = [];
  const meter = new Transform({
    transform(chunk, enc, cb) {
      size += chunk.length;
      if (size > f.size)
        return cb(new InputError("ZIP entry exceeds its declared size."));
      crc = crc32(chunk, crc);
      digest.update(chunk);
      if (mode === "thumb") chunks.push(chunk);
      cb(null, mode === "save" ? chunk : undefined);
    },
  });
  if (mode === "save")
    await pipeline(input, meter, fs.createWriteStream(f.temp, { flags: "wx" }));
  else await pipeline(input, meter);
  check(
    size === f.size && crc === f.entry.crc32,
    "Damaged ZIP. Download a fresh copy.",
  );
  if (mode === "thumb")
    return sharp(Buffer.concat(chunks), { limitInputPixels: 48000000 })
      .rotate()
      .resize(190, 135, { fit: "inside" })
      .webp()
      .toBuffer();
  return digest.digest("hex");
}
function child(dir, name) {
  return fs.readdirSync(dir).find((n) => key(n) === key(name));
}
function destination(root, parent, name) {
  const base = resolve(root, parent, true).file;
  if (!name) return { base, path: parent };
  component(name);
  const existing = child(base, name);
  let suggestion;
  if (existing) {
    const stem = name.replace(/_V\d+$/i, "");
    let n = Number(name.match(/_V(\d+)$/i)?.[1] || 1) + 1;
    check(Number.isSafeInteger(n), "Choose a shorter version number.");
    const used = new Set(fs.readdirSync(base).map(key));
    while (used.has(key(stem + "_V" + n))) n++;
    suggestion = stem + "_V" + n;
  }
  return {
    base,
    path: parent + "/" + (existing || name),
    existing,
    suggestion,
  };
}
async function samePackage(root, dir, job) {
  const { zip, files } = await openZip(job);
  try {
    for (const f of files) {
      const { file, st } = resolve(root, dir + "/" + f.name);
      if (st.size !== f.size) return false;
      const digest = createHash("sha256");
      for await (const chunk of fs.createReadStream(file)) digest.update(chunk);
      if (digest.digest("hex") !== (await part(zip, f, "hash"))) return false;
    }
    return true;
  } catch {
    return false;
  } finally {
    zip.close();
  }
}
// Synchronous publication keeps the browser index from seeing partial jobs.
// Only remove entries created by this transaction, after checking identity.
function publish(root, parent, name, files, dirs, kind) {
  const dest = destination(root, parent, name);
  check(!dest.existing, "This artwork folder already exists.");
  if (kind !== "files") component(name);
  const made = [];
  function remember(p, isDir) {
    const st = verify(p);
    made.push({ p, isDir, ino: st.ino, dev: st.dev });
  }
  function mkdir(relative) {
    let current = parent;
    for (const s of relative.split("/").filter(Boolean)) {
      const base = resolve(root, current, true).file;
      component(s);
      const existing = child(base, s);
      check(
        !existing || existing === s,
        "A folder with different capitalisation already exists.",
      );
      if (!existing) {
        const p = path.join(base, s);
        fs.mkdirSync(p);
        remember(p, true);
      }
      current += "/" + s;
      resolve(root, current, true);
    }
  }
  try {
    if (name) mkdir(name);
    for (const d of dirs) mkdir([name, d].filter(Boolean).join("/"));
    for (const f of files) {
      const parts = f.name.split("/"),
        leaf = parts.pop();
      mkdir([name, ...parts].filter(Boolean).join("/"));
      const dir = resolve(root, [dest.path, ...parts].join("/"), true).file;
      check(
        !child(dir, leaf),
        "Already exists. Choose another name for " + leaf + ".",
      );
      const file = path.join(dir, leaf);
      fs.copyFileSync(f.temp, file, fs.constants.COPYFILE_EXCL);
      remember(file, false);
      resolve(root, dest.path + "/" + f.name);
    }
    if (kind === "zip") {
      const state = artwork(root);
      if (!state.packages.includes(dest.path))
        saveArtwork(root, {
          ...state,
          packages: [...state.packages, dest.path],
        });
    }
    return dest.path;
  } catch (e) {
    for (const entry of made.reverse())
      try {
        const st = verify(entry.p);
        if (st?.ino === entry.ino && st.dev === entry.dev) {
          if (entry.isDir) fs.rmdirSync(entry.p);
          else fs.unlinkSync(entry.p);
        }
      } catch {}
    throw e;
  }
}
function dependencies(root, dir, files) {
  const names = new Set(files.map((f) => key(f.name))),
    bins = new Set();
  for (const f of files)
    for (const ref of f.refs) {
      check(
        typeof ref === "string" && !/[:\\?#\0]|^\//.test(ref),
        "Use only local relative model dependencies.",
      );
      const name = path.posix.join(path.posix.dirname(f.name), ref);
      name.split("/").forEach(component);
      check(
        imagePath.test(name) || /\.(mtl|bin)$/i.test(name),
        "Unsupported model dependency.",
      );
      if (!names.has(key(name))) {
        try {
          resolve(root, dir + "/" + name);
        } catch {
          throw new InputError(
            "Missing dependency. Include " + name + " with your model.",
          );
        }
      }
      if (/\.bin$/i.test(name)) bins.add(key(name));
    }
  for (const f of files)
    if (/\.bin$/i.test(f.name))
      check(
        bins.has(key(f.name)),
        "Include the GLTF that references " + f.name + ".",
      );
}
export function importRoutes(app, root) {
  const jobs = new Map();
  function clear(job) {
    jobs.delete(job.id);
    clearTimeout(job.timer);
    const dir = safe(root, job.relative);
    for (const name of fs.readdirSync(dir))
      if (/^(zip|\d+)$/.test(name))
        fs.unlinkSync(safe(root, job.relative + "/" + name));
    fs.rmdirSync(dir);
  }
  function expiry(job) {
    clearTimeout(job.timer);
    job.timer = setTimeout(
      () => {
        if (!job.busy)
          try {
            clear(job);
          } catch {}
        else expiry(job);
      },
      15 * 60 * 1000,
    );
    job.timer.unref();
  }
  function route(action, fn) {
    app.post("/art/" + action, async (req, res) => {
      let job;
      try {
        if (!["begin", "mkdir"].includes(action)) {
          const candidate = jobs.get(req.query.id || req.body?.id);
          if (action === "cancel" && candidate?.busy) {
            candidate.cancelled = true;
            return res.json({ ok: true });
          }
          check(
            candidate && !candidate.busy,
            "Preview expired or in use. Select your files again.",
          );
          job = candidate;
          job.busy = true;
        }
        const result = await fn(req, job);
        if (job) {
          if (job.cancelled || ["finish", "cancel"].includes(action))
            clear(job);
          else {
            job.busy = false;
            expiry(job);
          }
        }
        res.json(result);
      } catch (e) {
        if (job && (job.cancelled || action !== "check"))
          try {
            clear(job);
          } catch {}
        if (job) job.busy = false;
        res
          .status(400)
          .send(
            e instanceof InputError
              ? e.message
              : "Could not process these files. Check the archive, file formats and destination, then try again.",
          );
      }
    });
  }
  app.get("/art/preview/:id/:index", (req, res) => {
    const bytes = jobs.get(req.params.id)?.thumbs?.[Number(req.params.index)];
    if (!Buffer.isBuffer(bytes)) return res.sendStatus(404);
    res.type("image/webp").send(bytes);
  });
  route("mkdir", (req) => ({
    path: publish(root, req.body.parent, req.body.name, [], [], "folder"),
  }));
  route("begin", (req) => {
    const { kind, files } = req.body;
    check(
      jobs.size < 6 &&
        ["files", "zip"].includes(kind) &&
        Array.isArray(files) &&
        files.length > 0 &&
        files.length <= (kind === "zip" ? 1 : limits.count),
      "Select one ZIP or up to 1,000 files. Close unused imports.",
    );
    const add = inventory();
    const list = files.map(({ name, size }) => {
      if (kind === "zip") {
        component(name);
        check(
          /\.zip$/i.test(name) &&
            Number.isSafeInteger(size) &&
            size > 0 &&
            size <= limits.zip,
          "Select a ZIP up to 500 MiB.",
        );
      } else {
        add(name, size);
        check(
          !name.endsWith(".json") || name === "TRIPO.json",
          "Place TRIPO.json at the package root.",
        );
      }
      return { name, size };
    });
    const id = randomUUID(),
      relative = ".local/imports/" + id;
    fs.mkdirSync(safe(root, relative), { recursive: true });
    const job = { id, relative, kind, files: list, next: 0 };
    jobs.set(id, job);
    expiry(job);
    return { id };
  });
  route("transfer", async (req, job) => {
    const f = job.files[job.next];
    check(
      f &&
        req.is("application/octet-stream") &&
        Number(req.headers["content-length"]) === f.size,
      "Upload size changed. Choose the file again.",
    );
    f.temp = safe(root, job.relative + "/" + job.next);
    await pipeline(req, fs.createWriteStream(f.temp, { flags: "wx" }));
    check(fs.statSync(f.temp).size === f.size, "Upload interrupted.");
    job.next++;
    if (job.kind === "zip") {
      job.zip = f.temp;
      const { zip, wrapper, files } = await openZip(job);
      try {
        const thumbs = [];
        for (const image of files
          .filter((v) => imagePath.test(v.name))
          .slice(0, 4))
          thumbs.push(await part(zip, image, "thumb"));
        job.thumbs = thumbs;
        return {
          name: wrapper || f.name.slice(0, -4),
          files: files.map((v) => v.name),
          thumbs: thumbs.map((_, i) => "/api/art/preview/" + job.id + "/" + i),
        };
      } finally {
        zip.close();
      }
    }
    return { ok: true };
  });
  route("check", async (req, job) => {
    const { parent, name } = req.body;
    component(name);
    const dest = destination(root, parent, name);
    if (parent !== "Art" && key(path.posix.basename(parent)) === key(name))
      throw new InputError(
        "Choose the parent folder to avoid a nested package.",
      );
    if (!dest.existing) return { existing: false };
    const isFolder = verify(path.join(dest.base, dest.existing))?.isDirectory();
    return {
      existing: true,
      folder: isFolder,
      path: dest.path,
      suggestion: dest.suggestion,
      identical:
        isFolder && job.zip && (await samePackage(root, dest.path, job)),
    };
  });
  route("cancel", () => ({ ok: true }));
  route("finish", async (req, job) => {
    const { parent, name } = req.body;
    check(job.next === job.files.length, "Finish uploading all files first.");
    const dest = destination(root, parent, name);
    check(!dest.existing, "This artwork folder already exists.");
    let files = job.files,
      dirs = [];
    if (job.kind === "zip") {
      component(name);
      check(
        key(path.posix.basename(parent)) !== key(name) || parent === "Art",
        "Choose the parent folder to avoid a nested package.",
      );
      const pack = await openZip(job);
      files = pack.files;
      dirs = pack.dirs;
      try {
        for (const [i, f] of files.entries()) {
          check(!job.cancelled && !req.res.destroyed, "Import interrupted.");
          f.temp = safe(root, job.relative + "/" + (i + 1));
          await part(pack.zip, f, "save");
        }
      } finally {
        pack.zip.close();
      }
    }
    for (const f of files) {
      check(!job.cancelled && !req.res.destroyed, "Import interrupted.");
      f.refs = await validateFile(f.temp, f.name, f.size);
    }
    dependencies(root, dest.path, files);
    check(!job.cancelled && !req.res.destroyed, "Import interrupted.");
    return { path: publish(root, parent, name, files, dirs, job.kind) };
  });
}
