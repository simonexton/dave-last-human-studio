import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { artwork, settings, saveArtwork } from "./scripts/art-settings.mjs";
import { safe, hash, readRecords, atomic } from "./scripts/library.mjs";
import { resolve, segment } from "./art.mjs";
import { verify } from "./media.mjs";
import { component } from "./imports.mjs";
import { key, inside, versionOf, nextVersion, suffix } from "./ui/families.mjs";
import {
  leaf,
  parent,
  guard,
  location,
  source,
  destination,
  bin,
  tree,
  summary,
  same,
  moveExclusive,
  filtered,
  copyTree,
  removeVerified,
} from "./art-storage.mjs";
import {
  linkedResources,
  management,
  associations,
  resourceWarning,
  remapSettings,
  restoreSettings,
} from "./art-links.mjs";
const pending = ".local/art-operation.json";
const digest = (x) => hash(JSON.stringify(x));
const namePattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
function receipt(root, id) {
  guard(typeof id === "string" && namePattern.test(id), "Invalid bin item.");
  const base = bin(root, id),
    file = path.join(base, "manifest.json");
  const st = verify(file);
  guard(
    st?.isFile() && st.nlink === 1 && st.size < 64 * 1024 * 1024,
    "Artwork Bin details unavailable.",
  );
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  location(root, data.original);
  guard(
    data.id === id &&
      Array.isArray(data.entries) &&
      data.entries.length &&
      data.entries[0].name === "" &&
      typeof data.date === "string",
    "Invalid bin receipt.",
  );
  const proof = artwork(root).management?.receipts.find((x) =>
    x.startsWith(id + ":"),
  );
  guard(
    !proof || proof === id + ":" + digest(data),
    "Bin details have changed. Check your Art backup.",
  );
  return data;
}
function binDetails(root, id) {
  const data = receipt(root, id);
  return {
    id,
    original: data.original,
    date: data.date,
    dir: data.entries[0].dir,
    ...summary(data.entries),
    names: data.entries
      .filter((v) => !v.dir)
      .map((v) => v.name || leaf(data.original)),
  };
}
function inventory(root) {
  const base = bin(root);
  if (!base) return [];
  return fs
    .readdirSync(base)
    .filter((id) => namePattern.test(id))
    .map((id) => {
      try {
        return binDetails(root, id);
      } catch {
        return {
          id,
          problem: "Bin details unavailable. Check the separate Art backup.",
        };
      }
    });
}
function binFile(root, id) {
  return path.join(bin(root, id), "item");
}
function cleanContainer(root, id) {
  const dir = bin(root, id);
  const f = path.join(dir, "manifest.json");
  if (verify(f)?.isFile()) fs.unlinkSync(f);
  fs.rmdirSync(dir);
}
function freeOfDependencies(links) {
  return (
    links.blocked[0] ||
    (links.affected.length
      ? "Linked artwork must stay available. Archive instead or resolve its Studio links first."
      : "")
  );
}
function plan(root, input) {
  const { action, id } = input;
  guard(
    [
      "rename",
      "move",
      "duplicate",
      "version",
      "archive",
      "unarchive",
      "current",
      "bin",
      "restore",
      "delete",
    ].includes(action),
    "Choose an artwork action.",
  );
  const fromBin = ["restore", "delete"].includes(action),
    copy = ["duplicate", "version"].includes(action),
    logical = ["archive", "unarchive", "current"].includes(action);
  const receiptData = fromBin ? receipt(root, id) : null;
  const original = receiptData?.original || input.path;
  const from = fromBin ? binFile(root, id) : source(root, original).file;
  const entries = tree(from, fromBin || action === "bin");
  if (fromBin)
    guard(
      same(entries, receiptData.entries),
      "Bin contents changed. Check the separate Art backup.",
    );
  const dir = entries[0].dir,
    base = parent(original),
    name = leaf(original);
  const rows = readRecords(root),
    before = artwork(root),
    state = structuredClone(before),
    m = management(state);
  const group = versionOf(original);
  const namesAt = (p) =>
    fs.readdirSync(resolve(root, p, true).file).map((n) => p + "/" + n);
  const targets = fromBin ? [] : namesAt(base);
  const siblings = group
    ? targets
        .filter(
          (p) =>
            versionOf(p)?.family === group.family &&
            !m.archived.some((a) => inside(p, a)) &&
            verify(path.resolve(root, "..", p))?.isDirectory(),
        )
        .sort((a, b) => versionOf(b).number - versionOf(a).number)
    : [];
  const current = siblings.find((p) => m.current.includes(p)) || siblings[0];
  const candidate =
    action === "version" ? nextVersion(original, targets) : undefined;
  const mode = action === "version" ? input.mode || "complete" : "complete";
  guard(
    action !== "version" ||
      (dir && ["complete", "empty", "artwork"].includes(mode)),
    "Choose a version type.",
  );
  const selected = action === "version" ? filtered(entries, mode) : entries;
  const suffixOf = dir ? suffix(name) : path.extname(name);
  let proposed = name,
    container = base;
  if (action === "duplicate")
    proposed =
      name.slice(0, name.length - suffixOf.length) +
      "_Copy" +
      (dir ? "" : suffixOf);
  if (action === "version") proposed = leaf(candidate);
  if (
    ["move", "restore", "duplicate"].includes(action) &&
    input.parent !== undefined
  ) {
    location(root, input.parent, true);
    container = input.parent;
  }
  if (
    ["rename", "duplicate", "restore"].includes(action) &&
    input.name !== undefined
  )
    proposed = input.name;
  if (action === "restore" && input.asVersion && dir)
    proposed = leaf(nextVersion(container + "/" + name, namesAt(container)));
  component(proposed);
  if (action === "rename" && dir)
    guard(
      suffix(proposed) === suffixOf && proposed.length > suffixOf.length,
      "Keep the stage and version suffix. Use Create new version for a new number.",
    );
  if (!dir)
    guard(
      path.extname(proposed).toLowerCase() === suffixOf.toLowerCase() &&
        proposed.length > suffixOf.length,
      "Keep the original file extension.",
    );
  if (!dir && key(proposed) !== key(name))
    guard(
      !/^(CODEX\.md|ARTWORK_GUIDE\.md|TRIPO\.json)$/i.test(proposed),
      "This name is reserved for package instructions.",
    );
  const to =
    logical || action === "delete" || action === "bin"
      ? null
      : container + "/" + proposed;
  let conflict = "",
    block = "",
    fallback;
  if (to) {
    guard(
      !dir || fromBin || !inside(container, original),
      "Choose a folder outside the original.",
    );
    try {
      destination(root, to);
    } catch (e) {
      conflict = e.code ? "Check the destination folder." : e.message;
    }
    if (m.archived.some((a) => inside(to, a)))
      conflict = "Choose an active folder outside Archived artwork.";
  }
  const links = associations(
    rows,
    original,
    ["move", "rename"].includes(action) ? to : null,
  );
  const notes = [...links.affected, ...links.blocked];
  if (current === original) notes.push("Current browsing version");
  const chosen = Object.values(state.production || {}).some(
    (v) => v.preferred && inside(v.preferred, original),
  );
  if (chosen) notes.push("Preferred Codex model");
  if (
    state.packages.some((p) => inside(p, original)) ||
    Object.keys(state.production || {}).some((p) => inside(p, original))
  )
    notes.push("Package settings and recommendations");
  if (["move", "rename", "bin"].includes(action)) {
    block =
      links.blocked[0] ||
      resourceWarning(root, original, entries) ||
      linkedResources(root, original);
    if (action === "bin")
      block =
        block ||
        freeOfDependencies(links) ||
        (chosen
          ? "This package contains a preferred Codex model. Archive it to preserve the selection."
          : "");
    if (!conflict && !block && to)
      for (const [p, v] of Object.entries(state.production || {}))
        if (
          v.preferred &&
          inside(v.preferred, original) &&
          !inside(p, original) &&
          !inside(to, p)
        )
          block =
            "Choose a different Codex model before moving this one out of the package.";
  }
  if (copy && !conflict && mode === "complete")
    block = block || linkedResources(root, original);
  if (action === "duplicate" && !dir && /\.(gltf|obj|bin|mtl)$/i.test(name))
    block = "Duplicate the complete folder to include all linked resources.";
  if (action === "delete")
    block =
      freeOfDependencies(links) ||
      (chosen
        ? "A preferred Codex model points here. Resolve the selection first."
        : "");
  if (
    action === "duplicate" &&
    !dir &&
    /^(CODEX\.md|ARTWORK_GUIDE\.md|TRIPO\.json)$/i.test(name)
  )
    block = "Duplicate the whole package to keep its instructions together.";
  if (to && !conflict) {
    const overlap = associations(rows, to, null);
    if (
      overlap.affected.length ||
      overlap.blocked.length ||
      [
        ...state.packages,
        ...m.created,
        ...Object.keys(state.production || {}),
      ].some((p) => inside(p, to))
    )
      conflict =
        "Studio already has references at that location. Choose a different name.";
  }
  if (
    ["move", "rename", "duplicate", "version"].includes(action) &&
    m.archived.some((p) => inside(original, p))
  )
    block = "Restore archived artwork before changing its files.";
  if (action === "current") {
    guard(
      dir && group && siblings.includes(original),
      "Choose an active version.",
    );
    m.current = m.current.filter((p) => versionOf(p)?.family !== group.family);
    m.current.push(original);
  }
  if (action === "archive") {
    if (!m.archived.includes(original)) m.archived.push(original);
    m.current = m.current.filter((p) => !inside(p, original));
  }
  if (action === "unarchive")
    m.archived = m.archived.filter((p) => p !== original);
  if (
    current === original &&
    ["bin", "archive", "move", "rename"].includes(action)
  ) {
    fallback = siblings.find((p) => p !== original);
    if (fallback) notes.push("Browsing will switch to " + leaf(fallback));
  }
  let saved;
  if (!conflict && !block) {
    if (["move", "rename", "bin"].includes(action))
      saved = remapSettings(state, original, to);
    if (copy && dir) {
      if (state.packages.includes(original) || action === "version")
        state.packages.push(to);
      if (action === "version") m.created.push(to);
    }
    if (fromBin) {
      m.receipts = m.receipts.filter((x) => !x.startsWith(id + ":"));
      if (action === "restore")
        restoreSettings(state, original, to, receiptData.saved);
    }
  }
  const after = ["move", "rename"].includes(action) ? links.after : rows;
  const publicPlan = {
    original,
    action,
    dir,
    to,
    proposed,
    notes,
    conflict,
    block,
    fallback,
    mode,
    ...summary(selected),
    names: selected.filter((x) => !x.dir).map((x) => x.name || name),
  };
  const token = digest([publicPlan, entries, before, rows, receiptData]);
  return {
    publicPlan,
    token,
    from,
    entries,
    selected,
    rows,
    before,
    state,
    after,
    saved,
    logical,
    copy,
    fromBin,
  };
}
function updateIndex(root, from, to) {
  const index = ".local/art-index.json",
    file = safe(root, index);
  if (!fs.existsSync(file)) return;
  const seen = new Map(JSON.parse(fs.readFileSync(file, "utf8")));
  const next = new Map();
  for (const [p, date] of seen) if (!inside(p, from)) next.set(p, date);
  if (to)
    for (const [p, date] of seen)
      if (inside(p, from)) next.set(to + p.slice(from.length), date);
  atomic(root, index, JSON.stringify([...next]));
}

function journal(root) {
  const file = safe(root, pending);
  if (!fs.existsSync(file)) return;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}
function finish(root) {
  fs.unlinkSync(safe(root, pending));
}
function matches(file, expected) {
  return verify(file) && same(tree(file, true), expected);
}
function cleanupStage(root, id) {
  const dir = bin(root, id);
  if (!fs.readdirSync(dir).length) fs.rmdirSync(dir);
}
// Explicit recovery after a process interruption. Never move anything as a side effect of database restore.
export function recover(root) {
  const j = journal(root);
  guard(j, "No interrupted operation.");
  const { action, original, to, id, expected } = j;
  location(root, original);
  if (to) location(root, to);
  const state = digest([readRecords(root), artwork(root)]);
  const committed = state === j.after && (j.before !== j.after || j.done);
  guard(
    committed || state === j.before,
    "Studio data changed during an interruption. Check the recovery journal and backup before continuing.",
  );
  if (j.logical) {
    finish(root);
    return;
  }
  if (action === "delete") {
    const file = binFile(root, id);
    guard(
      !verify(file) || matches(file, expected),
      "Permanent deletion was interrupted. Check the remaining files against the Art backup.",
    );
    if (!verify(file)) cleanContainer(root, id);
    finish(root);
    return;
  }
  const from =
    action === "restore"
      ? binFile(root, id)
      : path.resolve(root, "..", original);
  const target =
    action === "bin" ? binFile(root, id) : path.resolve(root, "..", to);
  if (action !== "restore") resolve(root, parent(original), true);
  if (to) resolve(root, parent(to), true);
  if (committed) {
    guard(
      matches(target, expected),
      "Destination changed. Check the recovery backup.",
    );
    if (action === "restore") cleanContainer(root, id);
    if (j.copy) cleanupStage(root, id);
  } else if (j.copy) {
    const stage = binFile(root, id);
    if (verify(target) && !verify(stage)) {
      guard(
        matches(target, expected),
        "The copy changed. Check it before recovery.",
      );
      moveExclusive(target, stage);
    }
    if (verify(stage)) {
      // Preserve even a partial copy for inspection rather than discarding it.
      const entries = tree(stage, true);
      const manifest = {
        id,
        original: to,
        date: new Date().toISOString(),
        entries,
        saved: {
          packages: [],
          current: [],
          created: [],
          archived: [],
          production: {},
        },
      };
      fs.writeFileSync(
        path.join(bin(root, id), "manifest.json"),
        JSON.stringify(manifest),
        { flag: "wx", flush: true },
      );
    } else cleanupStage(root, id);
  } else {
    if (!verify(from)) {
      guard(
        matches(target, expected),
        "Cannot verify the moved artwork. Check the separate Art backup.",
      );
      if (action !== "restore") destination(root, original);
      moveExclusive(target, from);
    } else
      guard(
        matches(from, expected) && !verify(target),
        "Both locations need inspection. Check the recovery journal.",
      );
    if (action === "bin") cleanContainer(root, id);
  }
  finish(root);
}
export function managementRoutes(app, root, save, checked, safety) {
  let busy = false,
    progress = null;
  const previews = new Map();
  app.get("/art/management", (_, res) => {
    const j = journal(root);
    res.json({
      progress,
      pending:
        j && !busy
          ? { action: j.action, original: j.original, to: j.to }
          : undefined,
    });
  });
  app.get("/art/bin", (_, res) => {
    const items = inventory(root);
    const seen = new Set(items.map((v) => v.id));
    res.json({
      items,
      missing: (artwork(root).management?.receipts || []).filter(
        (x) => !seen.has(x.split(":")[0]),
      ).length,
    });
  });
  app.get("/art/bin/thumb", async (req, res) => {
    const id = req.query.id,
      data = receipt(root, id);
    const img = data.entries.find(
      (v) =>
        !v.dir &&
        v.size <= 24 * 1024 * 1024 &&
        /\.(png|jpe?g|webp)$/i.test(v.name || data.original),
    );
    guard(img, "No preview.");
    let f = binFile(root, id);
    if (img.name)
      for (const part of img.name.split("/")) {
        guard(segment(part) && verify(f)?.isDirectory(), "Invalid preview.");
        f = path.join(f, part);
      }
    const st = verify(f);
    guard(
      st?.isFile() && st.nlink === 1 && st.size === img.size,
      "Unavailable image.",
    );
    const bytes = fs.readFileSync(f);
    guard(hash(bytes) === img.hash, "Changed preview.");
    res
      .type("webp")
      .send(
        await sharp(bytes, { limitInputPixels: 48000000 })
          .resize(320, 220, { fit: "inside" })
          .webp()
          .toBuffer(),
      );
  });
  app.post("/art/recover", (req, res) => {
    guard(
      !busy && req.body.confirm === true,
      "Confirm artwork recovery first.",
    );
    const j = journal(root);
    guard(
      j && j.pid !== process.pid ? !running(j.pid) : true,
      "Another Studio window is still working.",
    );
    recover(root);
    res.json({ ok: true });
  });
  app.use((req, res, next) => {
    if (req.method === "POST" && (busy || fs.existsSync(safe(root, pending))))
      return res
        .status(409)
        .send(
          "An artwork operation is pending. Check Art Folders before making more changes.",
        );
    next();
  });
  app.post("/art/manage", async (req, res) => {
    const { review, confirmed, confirmName, ...input } = req.body;
    const planData = plan(root, input);
    const {
      publicPlan: out,
      token,
      from,
      entries,
      selected,
      rows,
      before,
      state,
      after,
      saved,
      logical,
      copy,
      fromBin,
    } = planData;
    if (!review) {
      const code = randomUUID();
      if (previews.size > 128) previews.delete(previews.keys().next().value);
      previews.set(code, { token, expires: Date.now() + 300000 });
      return res.json({ ...out, review: code });
    }
    const prior = previews.get(review);
    previews.delete(review);
    guard(
      confirmed === true &&
        prior?.token === token &&
        prior.expires > Date.now(),
      "Artwork or settings changed. Review the operation again.",
    );
    guard(!out.block && !out.conflict, out.block || out.conflict);
    const { action, original, to, dir } = out;
    if (action === "delete")
      guard(
        input.permanent === true && (!dir || confirmName === leaf(original)),
        "Confirm permanent deletion and the exact folder name.",
      );
    const id = fromBin ? input.id : randomUUID();
    checked(after);
    settings(state);
    if (!same(rows, after)) safety();
    const expected = logical
      ? []
      : fromBin || action === "bin"
        ? entries
        : filtered(
            tree(from, true),
            action === "version" ? out.mode : "complete",
          );
    const manifest = {
      id,
      original,
      date: new Date().toISOString(),
      entries: expected,
      saved,
    };
    if (action === "bin")
      management(state).receipts.push(id + ":" + digest(manifest));
    settings(state);
    const j = {
      id,
      action,
      logical,
      copy,
      original,
      to,
      expected,
      before: digest([rows, before]),
      after: digest([after, state]),
      pid: process.pid,
    };
    fs.mkdirSync(safe(root, ".local"), { recursive: true });
    fs.writeFileSync(safe(root, pending), JSON.stringify(j), {
      flag: "wx",
      flush: true,
    });
    busy = true;
    const owned = new Map();
    let target,
      stage,
      created = false,
      moved = false,
      committed = false;
    try {
      guard(
        digest([readRecords(root), artwork(root)]) === j.before,
        "Studio changed. Review again.",
      );
      if (copy || action === "bin") {
        bin(root, id, true);
        created = true;
        stage = binFile(root, id);
      }
      if (copy) {
        progress = { done: 0, size: out.size };
        await copyTree(
          from,
          stage,
          selected,
          (done, size) => {
            progress = { done, size };
          },
          owned,
        );
        guard(
          matches(binFile(root, id), expected),
          "The copy does not match the source.",
        );
      }
      if (!logical) {
        const live = fromBin ? binFile(root, id) : source(root, original).file;
        guard(
          live === from &&
            same(tree(live, fromBin || action === "bin"), entries),
          "Source changed. Review again.",
        );
        guard(
          digest([readRecords(root), artwork(root)]) === j.before,
          "Studio changed. Review again.",
        );
        if (action === "bin")
          fs.writeFileSync(
            path.join(bin(root, id), "manifest.json"),
            JSON.stringify(manifest),
            { flag: "wx", flush: true },
          );
        if (action === "delete") {
          guard(
            !freeOfDependencies(
              associations(readRecords(root), original, null),
            ),
            "A production reference now needs this item.",
          );
          removeVerified(live, expected);
        } else {
          target = action === "bin" ? binFile(root, id) : destination(root, to);
          moveExclusive(copy ? stage : live, target);
          moved = true;
          guard(
            matches(target, expected),
            "The moved artwork could not be verified.",
          );
        }
      }
      if (same(rows, after)) saveArtwork(root, state);
      else save(root, rows, after, undefined, state);
      committed = true;
      atomic(root, pending, JSON.stringify({ ...j, done: true }));
      if (fromBin) cleanContainer(root, id);
      if (copy) cleanupStage(root, id);
      if (["move", "rename", "bin"].includes(action))
        updateIndex(root, original, to);
      finish(root);
      res.json({ ...out, ok: true });
    } catch (e) {
      if (!committed && action !== "delete") {
        if (moved) {
          guard(
            matches(target, expected),
            "The destination changed. Check recovery before continuing.",
          );
          if (!copy && !fromBin) destination(root, original);
          moveExclusive(target, copy ? stage : from);
        }
        if (created) {
          if (copy && verify(stage)) {
            const partial = tree(stage, true);
            guard(
              partial.every(
                (v) =>
                  owned.has(v.name) &&
                  verify(path.join(stage, v.name))?.ino === owned.get(v.name) &&
                  expected.some(
                    (x) =>
                      v.name === x.name &&
                      v.dir === x.dir &&
                      (x.dir || x.size >= v.size),
                  ),
              ),
              "Unexpected files in staging. Check recovery.",
            );
            removeVerified(stage, partial);
          }
          cleanContainer(root, id);
        }
        finish(root);
      }
      throw e;
    } finally {
      busy = false;
      progress = null;
    }
  });
  app.use((error, req, res, next) => {
    const message = {
      EBUSY: "Close the file in other apps, then try again.",
      EPERM: "Close any open files and check your Art folder permissions.",
      EACCES: "Check your permission to change this Art folder.",
      ENOSPC: "There is not enough room. Free some space before trying again.",
      EEXIST: "That location is occupied. Choose another name or folder.",
      ENOENT:
        "A file or folder is missing. Refresh Art Folders and check the location.",
    }[error.code];
    if (!message || res.headersSent) return next(error);
    res.status(409).send(message);
  });
}
function running(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code !== "ESRCH";
  }
}
