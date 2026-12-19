import fs from "node:fs";
import path from "node:path";
import { key, inside, versionOf } from "./ui/families.mjs";
import { leaf, parent, guard } from "./art-storage.mjs";
import { resolve } from "./art.mjs";
import { verify } from "./media.mjs";
import { progress } from "./ui/catalog.mjs";
export function management(state) {
  return (state.management ??= {
    archived: [],
    current: [],
    created: [],
    receipts: [],
  });
}
export function translate(p, from, to) {
  return inside(p, from) ? to + p.slice(from.length) : p;
}
// Only rewrite the known path fields. Free text and unknown fields stay intact.
export function associations(rows, from, to) {
  const affected = [],
    blocked = [];
  const after = rows.map((original) => {
    let match = false;
    const row = structuredClone(original);
    function change(p) {
      if (typeof p !== "string" || !inside(p, from)) return p;
      match = true;
      return to ? translate(p, from, to) : p;
    }
    const relative = (p) => change("Art/" + p).slice(4);
    if (row.artPath) row.artPath = relative(row.artPath);
    if (row.artFiles) row.artFiles = row.artFiles.map(relative);
    if (row.media) for (const m of row.media) m.path = change(m.path);
    if (row.cover) row.cover = change(row.cover);
    for (const k of ["missingFiles", "unlinked", "verifiedPaths"])
      if (row[k]) row[k] = row[k].map(change);
    for (const r of row.appearanceReviews || [])
      if (r.screenshots) r.screenshots = r.screenshots.map(change);
    const statuses = progress(original).filter(
      (v) => v === "Approved" || v === "In game",
    );
    if (match) {
      affected.push([row.title || row.id, ...statuses].join(" · "));
      if (
        statuses.length ||
        row.visuallyApproved ||
        row.decision === "approved" ||
        row.appearanceReviews?.some((v) => v.result === "Approved")
      )
        blocked.push("Protected production artwork · " + (row.title || row.id));
    }
    // Inspect references outside fields that Studio can safely change.
    const probe = structuredClone(original);
    for (const k of [
      "artPath",
      "artFiles",
      "cover",
      "missingFiles",
      "unlinked",
      "verifiedPaths",
    ])
      delete probe[k];
    for (const m of probe.media || []) delete m.path;
    for (const review of probe.appearanceReviews || [])
      delete review.screenshots;
    const needle = key(from).slice(4);
    function mentions(v) {
      if (typeof v === "string") {
        const text = key(v.replaceAll("\\", "/"));
        return (
          text.includes(key(from)) ||
          (needle.includes("/") && text.includes(needle))
        );
      }
      return !!v && typeof v === "object" && Object.values(v).some(mentions);
    }
    if (mentions(probe))
      blocked.push(
        "Referenced in " +
          (row.title || row.id) +
          ". Review its text or external links first.",
      );
    return row;
  });
  return { after, affected, blocked };
}
export function resourceWarning(root, p, entries) {
  const folder = entries[0].dir;
  if (!folder && /^(codex\.md|artwork_guide\.md|tripo\.json)$/i.test(leaf(p)))
    return "This document defines the package workflow. Manage the whole package instead.";
  if (
    folder &&
    /^(Design|Tripo|References|Source|Blender|Screenshots|Optimised|Optimized)$/i.test(
      leaf(p),
    ) &&
    fs
      .readdirSync(resolve(root, parent(p), true).file)
      .some((n) => /^(CODEX\.md|TRIPO\.json)$/i.test(n))
  )
    return "This is a package section. Keep it with its artwork package.";
  if (!folder && /\.(gltf|bin|obj|mtl|import|tres|res)$/i.test(p))
    return "Keep model resources and their supporting files together. Manage the containing folder.";
  const base = resolve(root, parent(p), true).file;
  if (
    fs
      .readdirSync(base)
      .some(
        (n) =>
          /\.(gltf|mtl|obj)$/i.test(n) || key(n) === key(leaf(p) + ".import"),
      )
  )
    return "A nearby model may rely on these files. Manage the containing folder instead.";
  if (
    !folder &&
    /\.(png|jpe?g|webp)$/i.test(p) &&
    fs.readdirSync(base).some((n) => /\.(blend|fbx)$/i.test(n))
  )
    return "A working model may rely on this image. Keep them together.";
  if (
    !folder &&
    /^(tripo)$/i.test(leaf(parent(p))) &&
    /\b(front|back|rear|left|right)\b/i.test(leaf(p))
  )
    return "This directional reference belongs to a Tripo set. Manage the complete package.";
  const source = resolve(root, p, folder).file;
  for (const entry of entries) {
    if (entry.dir) continue;
    const n = entry.name || leaf(p);
    if (!/\.(gltf|obj|mtl|md|txt|gd|py|tscn|tres|json)$/i.test(n)) continue;
    if (entry.size > 8 * 1024 * 1024)
      return "A large dependency file needs manual review.";
    const raw = fs
      .readFileSync(folder ? path.join(source, n) : source, "utf8")
      .replaceAll("\\", "/");
    if (key(raw).includes(key(p)) || key(raw).includes(key(p.slice(4)) + "/"))
      return (
        "An embedded path in " + n + " may break. Review it before moving."
      );
    if (
      /\.(gltf|obj|mtl)$/i.test(n) &&
      /(\.\.\/|%2e|[a-z]:\/|https?:\/\/)/i.test(raw)
    )
      return "A model references resources outside its folder. Keep it in place.";
  }
  // Check adjacent readable documents for paths that would be left dangling.
  for (const n of fs.readdirSync(base)) {
    if (!/\.(md|txt|json|gd|py|tscn|tres)$/i.test(n) || key(n) === key(leaf(p)))
      continue;
    const f = path.join(base, n),
      st = verify(f);
    if (!st?.isFile() || st.nlink !== 1 || st.size > 2097152) continue;
    const text = key(fs.readFileSync(f, "utf8").replaceAll("\\", "/"));
    if (
      text.includes(key(p)) ||
      text.includes(key(leaf(p)) + (folder ? "/" : ""))
    )
      return (
        "A reference in " +
        n +
        " needs review. Archive instead to keep the path."
      );
  }
}
export function remapSettings(state, from, to) {
  const m = management(state);
  const maps = (p) => translate(p, from, to);
  const update = (values) =>
    values.filter((p) => to || !inside(p, from)).map(maps);
  const saved = {
    packages: state.packages.filter((p) => inside(p, from)),
    production: {},
    archived: m.archived.filter((p) => inside(p, from)),
    current: m.current.filter((p) => inside(p, from)),
    created: m.created.filter((p) => inside(p, from)),
  };
  state.packages = update(state.packages);
  for (const k of ["archived", "current", "created"]) m[k] = update(m[k]);
  if (state.production) {
    const result = {};
    for (const [p, v] of Object.entries(state.production)) {
      if (inside(p, from)) {
        saved.production[p] = structuredClone(v);
        if (!to) continue;
      }
      if (v.preferred && inside(v.preferred, from)) {
        guard(
          (to && inside(to, p)) || inside(p, from),
          "This is the preferred Codex model. Select a replacement first.",
        );
        v.preferred = maps(v.preferred);
      }
      guard(!result[maps(p)], "Two production settings would collide.");
      result[maps(p)] = v;
    }
    state.production = result;
  }
  return saved;
}
export function restoreSettings(state, from, to, saved) {
  const m = management(state);
  const map = (p) => {
    guard(inside(p, from), "Invalid bin metadata.");
    return translate(p, from, to);
  };
  state.packages.push(...saved.packages.map(map));
  for (const k of ["archived", "created"])
    m[k].push(
      ...saved[k].filter((p) => p !== from || k !== "archived").map(map),
    );
  for (const p of saved.current) {
    const target = map(p);
    if (
      !m.current.some((x) => versionOf(x)?.family === versionOf(target)?.family)
    )
      m.current.push(target);
  }
  for (const [p, v] of Object.entries(saved.production)) {
    state.production ??= {};
    guard(
      !state.production[map(p)],
      "A model preference already exists there. Choose another location.",
    );
    state.production[map(p)] = {
      ...v,
      ...(v.preferred && { preferred: map(v.preferred) }),
    };
  }
}

// Only read resource declarations, never render or execute a production source.
// Use sibling and ancestor boundaries for relative paths, including nested textures.
const dependencies = new Map();
function resourcePaths(file, st) {
  const old = dependencies.get(file),
    stamp = [st.ino, st.size, st.mtimeMs, st.ctimeMs].join(":");
  if (old?.stamp === stamp) return old.refs;
  let refs = [];
  try {
    if (/\.(glb|gltf)$/i.test(file)) {
      let data;
      if (/\.glb$/i.test(file)) {
        const fd = fs.openSync(file, "r");
        try {
          const header = Buffer.alloc(20);
          guard(
            fs.readSync(fd, header) === 20 &&
              header.toString("ascii", 0, 4) === "glTF" &&
              header.readUInt32LE(16) === 0x4e4f534a,
            "Invalid GLB",
          );
          const len = header.readUInt32LE(12);
          guard(len <= 16 * 1024 * 1024, "Large GLB header");
          data = Buffer.alloc(len);
          guard(fs.readSync(fd, data) === len, "Invalid GLB");
        } finally {
          fs.closeSync(fd);
        }
      } else {
        guard(st.size <= 16 * 1024 * 1024, "Large GLTF");
        data = fs.readFileSync(file);
      }
      const doc = JSON.parse(data.toString("utf8"));
      refs = [...(doc.buffers || []), ...(doc.images || [])]
        .map((x) => x.uri)
        .filter((u) => u && !/^data:/i.test(u))
        .map(decodeURIComponent);
    } else {
      guard(st.size <= 32 * 1024 * 1024, "Large model reference file");
      refs = Array.from(
        fs
          .readFileSync(file, "utf8")
          .matchAll(/^\s*(?:mtllib|map_\w+|bump|disp|decal)\s+([^\r\n]+)/gim),
        (m) => m[1].trim(),
      );
    }
    refs = refs.map((r) =>
      path.resolve(path.dirname(file), r.replaceAll("\\", "/")),
    );
  } catch {
    refs = null;
  }
  if (dependencies.size > 500) dependencies.clear();
  dependencies.set(file, { stamp, refs });
  return refs;
}
export function linkedResources(root, original) {
  const base = resolve(root, "Art", true).file;
  const target = path.resolve(root, "..", original);
  const within = (f) =>
    inside(f.replaceAll("\\", "/"), target.replaceAll("\\", "/"));
  function scan(dir) {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.name.startsWith(".") || d.isSymbolicLink()) continue;
      const file = path.join(dir, d.name);
      if (d.isDirectory()) {
        if (!verify(file)?.isDirectory()) continue;
        const warning = scan(file);
        if (warning) return warning;
      } else if (d.isFile() && /\.(glb|gltf|obj|mtl)$/i.test(d.name)) {
        const st = verify(file);
        if (!st?.isFile() || st.nlink !== 1) continue;
        const refs = resourcePaths(file, st);
        if (!refs) {
          if (within(file) || within(dir) || dir === path.dirname(target))
            return (
              "Studio could not verify the resources for " +
              d.name +
              ". Archive instead."
            );
          continue;
        }
        if (refs.some((r) => within(file) !== within(r)))
          return (
            "Moving this item would separate " +
            d.name +
            " from its resources. Manage their parent folder instead."
          );
      }
    }
  }
  return scan(base);
}
