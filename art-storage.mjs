import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { resolve, segment } from "./art.mjs";
import { component } from "./imports.mjs";
import { verify } from "./media.mjs";
import { key } from "./ui/families.mjs";
export const leaf = (p) => p.split("/").at(-1);
export const parent = (p) => p.slice(0, p.lastIndexOf("/"));
export function guard(ok, message) {
  if (!ok) throw Error(message);
}
export function location(root, p, allowRoot = false) {
  guard(
    typeof p === "string" &&
      ((allowRoot && p === "Art") || p.startsWith("Art/")) &&
      p.length <= 1000,
    "Choose a location inside Art.",
  );
  for (const part of p.split("/")) component(part);
}
export function source(root, p) {
  location(root, p);
  const base = resolve(root, parent(p), true).file;
  const names = fs.readdirSync(base).filter((n) => key(n) === key(leaf(p)));
  guard(
    names.length === 1 && names[0] === leaf(p),
    "The item changed or has a conflicting name. Refresh Art Folders.",
  );
  return resolve(root, p, verify(path.join(base, leaf(p)))?.isDirectory());
}
export function destination(root, p) {
  location(root, p);
  const base = resolve(root, parent(p), true).file;
  guard(
    !fs.readdirSync(base).some((n) => key(n) === key(leaf(p))),
    "That name is taken. Choose another name or destination.",
  );
  return path.join(base, leaf(p));
}
export function bin(root, id, create = false) {
  const base = resolve(root, "Art", true).file;
  let file = path.join(base, ".studio-art-bin");
  if (create && !verify(file)) fs.mkdirSync(file);
  if (!verify(file) && !id) return null;
  guard(
    verify(file)?.isDirectory(),
    "The protected Artwork Bin is unavailable.",
  );
  if (id !== undefined) {
    guard(
      typeof id === "string" &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id),
      "Invalid bin item.",
    );
    file = path.join(file, id);
    if (create) fs.mkdirSync(file);
    guard(verify(file)?.isDirectory(), "This bin item is unavailable.");
  }
  return file;
}
export function fileHash(file) {
  const fd = fs.openSync(file, "r"),
    hash = createHash("sha256"),
    buf = Buffer.allocUnsafe(1024 * 1024);
  try {
    let n;
    while ((n = fs.readSync(fd, buf))) hash.update(buf.subarray(0, n));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}
// Inventory only the selected tree. No links, hard links or ambiguous names.
export function tree(file, content = false) {
  const entries = [];
  function walk(f, name) {
    const st = verify(f);
    guard(
      st && (st.isDirectory() || (st.isFile() && st.nlink === 1)),
      "Missing file, link or shared file. Leave the original in place and use Archive.",
    );
    const dir = st.isDirectory();
    guard(
      entries.length < 50000 && name.split("/").length <= 64,
      "Manage a smaller folder.",
    );
    entries.push({
      name,
      dir,
      size: dir ? 0 : st.size,
      ...(content
        ? dir
          ? {}
          : { hash: fileHash(f) }
        : { time: st.mtimeMs, change: st.ctimeMs, ino: st.ino }),
    });
    if (!dir) return;
    const children = fs.readdirSync(f).sort();
    guard(
      new Set(children.map(key)).size === children.length,
      "Some names differ only by case.",
    );
    for (const n of children) {
      guard(
        segment(n),
        "A hidden or unsafe item needs attention. Archive this folder instead.",
      );
      walk(path.join(f, n), name ? name + "/" + n : n);
    }
  }
  walk(file, "");
  return entries;
}
export function summary(entries) {
  const files = entries.filter((x) => !x.dir);
  return {
    files: files.length,
    folders: entries.filter((x) => x.dir && x.name).length,
    size: files.reduce((n, x) => n + x.size, 0),
  };
}
export function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
export function moveExclusive(from, to) {
  guard(!verify(to), "Destination occupied. Nothing was overwritten.");
  const st = verify(from);
  if (st?.isDirectory()) fs.renameSync(from, to);
  else {
    guard(st?.isFile() && st.nlink === 1, "The original is missing or shared.");
    // An exclusive hard link prevents Windows rename from replacing a file.
    fs.linkSync(from, to);
    try {
      guard(
        verify(to)?.ino === st.ino && verify(from)?.ino === st.ino,
        "File changed during move.",
      );
      fs.unlinkSync(from);
    } catch (e) {
      if (verify(to)?.ino === st.ino) fs.unlinkSync(to);
      throw e;
    }
  }
}
export function filtered(entries, mode) {
  if (mode === "empty") return entries.slice(0, 1);
  if (mode !== "artwork") return entries;
  const files = entries.filter(
    (v) =>
      !v.dir &&
      (/^(CODEX\.md|ARTWORK_GUIDE\.md|TRIPO\.json)$/i.test(v.name) ||
        /^(?:(?:Design|References|Tripo)\/.*|[^/]+)\.(png|webp|jpe?g|md|txt|pdf)$/i.test(
          v.name,
        )),
  );
  const keep = new Set([""]);
  for (const f of files) {
    let p = f.name;
    while (p.includes("/")) {
      p = parent(p);
      keep.add(p);
    }
  }
  return entries.filter((v) => (v.dir ? keep.has(v.name) : files.includes(v)));
}
export async function copyTree(from, to, entries, progress, owned) {
  const { size } = summary(entries);
  const space = fs.statfsSync(path.dirname(to));
  guard(
    space.bavail * space.bsize >= size,
    "There is not enough free storage for this copy.",
  );
  let done = 0;
  for (const v of entries) {
    const src = v.name ? path.join(from, v.name) : from,
      dst = v.name ? path.join(to, v.name) : to;
    guard(verify(path.dirname(dst))?.isDirectory(), "Copy destination changed.");
    if (v.dir) {
      fs.mkdirSync(dst);
      owned.set(v.name, verify(dst).ino);
      continue;
    }
    const st = verify(src);
    guard(
      st?.isFile() && st.nlink === 1 && st.ino === v.ino,
      "A source file changed during copying.",
    );
    const input = fs.openSync(src, "r");
    try {
      const output = fs.openSync(dst, "wx");
      try {
        owned.set(v.name, fs.fstatSync(output).ino);
        const buf = Buffer.allocUnsafe(1024 * 1024);
        let n;
        while ((n = fs.readSync(input, buf))) {
          guard(
            fs.writeSync(output, buf, 0, n) === n,
            "Could not finish the copy.",
          );
          done += n;
          progress(done, size);
          await new Promise((resolve) => setImmediate(resolve));
        }
        fs.fsyncSync(output);
      } finally {
        fs.closeSync(output);
      }
    } finally {
      fs.closeSync(input);
    }
  }
}
// Delete only the exact inspected contents, never recurse through a changed tree.
export function removeVerified(file, manifest) {
  guard(
    same(tree(file, true), manifest),
    "Contents changed. Deletion stopped.",
  );
  for (const v of [...manifest].reverse()) {
    const f = v.name ? path.join(file, v.name) : file;
    const st = verify(f);
    if (v.dir && st?.isDirectory()) fs.rmdirSync(f);
    else {
      guard(
        st?.isFile() && st.nlink === 1 && fileHash(f) === v.hash,
        "File changed. Deletion stopped.",
      );
      fs.unlinkSync(f);
    }
  }
}
