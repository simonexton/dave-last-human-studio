import { protection, policy, policySchema, filename } from "./protection.mjs";
import { managementRoutes } from "./management.mjs";
import {
  artwork,
  settings,
  saveArtwork,
  validateGuide,
} from "./scripts/art-settings.mjs";
import { importRoutes } from "./imports.mjs";
import { artRoutes, validateAssociation } from "./art.mjs";
import {
  discover,
  mediaRoutes,
  assetSchema,
  modelDigest,
  upload,
  checkFiles,
} from "./media.mjs";
import { filesFor } from "./ui/catalog.mjs";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { zipSync, unzipSync } from "fflate";
import {
  safe,
  readRecords,
  validate,
  atomic,
  hash,
  context,
  lastExport,
} from "./scripts/library.mjs";

const id = z.string().regex(/^[a-z0-9-]{1,100}$/);
const optional = z.string().optional();
const record = z
  .object({
    id,
    ...assetSchema,
    verifiedPaths: z.array(z.string()).optional(),
    artFiles: z.array(z.string()).optional(),
    gameFiles: z.array(z.string()).optional(),
    kind: z.enum([
      "idea",
      "note",
      "task",
      "decision",
      "question",
      "chapter",
      "story",
      "character",
      "location",
      "puzzle",
      "asset",
      "session",
    ]),
    title: z.string().regex(/\S/).max(250),
    body: z.string(),
    decision: z.enum([
      "working",
      "approved",
      "established",
      "open",
      "mixed",
      "proposed",
      "historical",
      "rejected",
      "superseded",
    ]),
    workflow: z.enum([
      "ideas",
      "planned",
      "active",
      "paused",
      "review",
      "done",
      "unverified",
    ]),
    links: z.array(id),
    requires: z.array(id).optional(),
    archived: z.boolean().optional(),
    order: z.number().optional(),
    boardOrder: z.number().optional(),
    inEngine: z.boolean().optional(),
    visuallyApproved: z.boolean().optional(),
    conflict: z.boolean().optional(),
    ideaCategory: z.string().regex(/\S/).max(80).optional(),
    ideaStage: z.enum(["new", "exploring", "parked"]).optional(),
    created: z.iso.datetime({ offset: true }).optional(),
    ...Object.fromEntries(
      "artPath gamePath source date updated author rationale supersedes tools clues solution consequence retry accessibility unresolved nextAction portrait"
        .split(" ")
        .map((k) => [k, optional]),
    ),
  })
  .passthrough();
function checked(rows) {
  const result = z.array(record).min(1).safeParse(rows);
  if (!result.success)
    throw Error(
      "Invalid record field " + result.error.issues[0].path.join("."),
    );
  validate(result.data);
  return rows;
}
const json = (r) => JSON.stringify(r, null, 2) + "\n";
const standardGuide = fs
  .readFileSync(new URL("./artwork-standards.md", import.meta.url), "utf8")
  .replaceAll("\r\n", "\n");
const projectGuide = (root) => artwork(root).guides.at(-1) ?? standardGuide;
const defaultMessage = fs
  .readFileSync(new URL("./recovery-message.txt", import.meta.url), "utf8")
  .replaceAll("\r\n", "\n")
  .trimEnd();
const messageSchema = z.string().max(50000).regex(/\S/).nullable();
function message(root) {
  const file = safe(root, "recovery.local");
  return fs.existsSync(file)
    ? messageSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")))
    : null;
}
const revision = (rows) =>
  hash(JSON.stringify([...rows].sort((a, b) => a.id.localeCompare(b.id))));
function archive(root, dir = "archive") {
  return fs
    .readdirSync(safe(root, dir), { withFileTypes: true })
    .flatMap((d) => {
      if (
        /^(?:\.env.*|\.git|node_modules|backups|\.local|\.ssh|credentials(?:\..*)?|secrets?(?:\..*)?)$|\.(?:zip|log|tmp|pem|pfx|key)$/i.test(
          d.name,
        )
      )
        return [];
      const name = dir + "/" + d.name;
      safe(root, name);
      return d.isDirectory() ? archive(root, name) : [name];
    });
}
function pack(files) {
  return Buffer.from(zipSync(files, { level: 0, mtime: new Date(2000, 0, 1) }));
}
const fileCache = new Map();
function snapshot(root, include = false) {
  let total = 0;
  const files = {},
    checks = {},
    rows = checked(readRecords(root));
  for (const name of [
    ...archive(root),
    ...rows.map((r) => "records/" + r.id + ".json"),
  ].sort()) {
    const f = safe(root, name),
      st = fs.lstatSync(f, { bigint: true });
    if (!st.isFile() || st.nlink !== 1n)
      throw Error("Shared or invalid source file.");
    if ((total += Number(st.size)) > 64000000)
      throw Error("Studio exceeds the 64 MB recovery limit.");
    const key = [st.ino, st.size, st.ctimeNs, st.mtimeNs].join(":");
    const old = fileCache.get(f);
    if (!include && old?.key === key) checks[name] = old.sum;
    else {
      const data = fs.readFileSync(f);
      if (
        /\.(?:md|txt|json)$/i.test(name) &&
        /(?:sk-[\w-]{24,}|ghp_\w{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(
          data.toString("utf8"),
        )
      )
        throw Error("Remove credentials from project data before backing up.");
      checks[name] = hash(data);
      fileCache.set(f, { key, sum: checks[name] });
      if (include) files[name] = data;
    }
  }
  const meta = {
    recoveryMessage: message(root),
    artwork: artwork(root),
    policy: policy(root),
    checks,
  };
  if (
    /(?:sk-[\w-]{24,}|ghp_\w{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(
      meta.recoveryMessage ?? "",
    )
  )
    throw Error(
      "Remove credentials from your recovery message before backing up.",
    );
  return { files, meta, source: hash(JSON.stringify(meta)) };
}
export const source = (root) => snapshot(root).source;
function important(root) {
  const critical = readRecords(root).map(
    ({ id, decision, archived, appearanceReviews, visuallyApproved }) => [
      id,
      decision,
      archived,
      appearanceReviews,
      visuallyApproved,
    ],
  );
  return hash(JSON.stringify([critical, message(root), artwork(root)]));
}
export function backup(root) {
  const { files, meta, source } = snapshot(root, true);
  return pack({
    "studio.json": Buffer.from(
      json({ format: 2, created: new Date().toISOString(), ...meta, source }),
    ),
    ...files,
  });
}
export function readBackup(root, data, preview = false) {
  if (!Buffer.isBuffer(data) || data.length > 65000000 || data.length < 22)
    throw Error("Invalid or oversized Studio ZIP.");
  const allowed = new Set(archive(root)),
    seen = new Set();
  let total = 0;
  const files = unzipSync(new Uint8Array(data), {
    filter: (f) => {
      if (
        seen.size >= 12000 ||
        seen.has(f.name) ||
        (!allowed.has(f.name) &&
          f.name !== "studio.json" &&
          !/^records\/[a-z0-9-]{1,100}\.json$/.test(f.name)) ||
        f.compression !== 0 ||
        f.size !== f.originalSize ||
        (total += f.size) > 64000000
      )
        throw Error("Unsafe or incompatible ZIP");
      seen.add(f.name);
      return true;
    },
  });
  if (!pack(files).equals(data)) throw Error("ZIP integrity check failed");
  const differences = [];
  for (const name of allowed)
    if (
      !seen.has(name) ||
      !fs.readFileSync(safe(root, name)).equals(files[name] ?? new Uint8Array())
    )
      differences.push(name);
  if (differences.length && !preview)
    throw Error(
      "Historical sources differ. Recover in a separate matching Studio copy.",
    );
  const parse = (n) => JSON.parse(Buffer.from(files[n]).toString("utf8"));
  if (!seen.has("studio.json")) throw Error("Missing Studio backup details.");
  const metadata = parse("studio.json");
  if (![1, 2].includes(metadata.format)) throw Error("Unknown backup version");
  const recoveryMessage =
    metadata.format === 2
      ? messageSchema.parse(metadata.recoveryMessage)
      : undefined;
  const rows = checked(
    Object.keys(files)
      .filter((n) => n.startsWith("records/"))
      .map((n) => {
        const row = parse(n);
        if (n !== "records/" + row.id + ".json") throw Error("Mismatched ID");
        return row;
      }),
  );
  const config =
    metadata.policy === undefined
      ? undefined
      : policySchema.parse(metadata.policy);
  if (
    metadata.source !== undefined ||
    metadata.checks !== undefined ||
    config
  ) {
    const checks = Object.fromEntries(
      Object.keys(files)
        .filter((n) => n !== "studio.json")
        .sort()
        .map((n) => [n, hash(files[n])]),
    );
    const computed = hash(
      JSON.stringify({
        recoveryMessage,
        artwork: metadata.artwork,
        policy: config,
        checks,
      }),
    );
    if (
      metadata.format !== 2 ||
      !config ||
      !metadata.artwork ||
      computed !== metadata.source ||
      JSON.stringify(metadata.checks) !== JSON.stringify(checks)
    )
      throw Error("Studio checksum verification failed.");
  }
  return {
    rows,
    differences,
    files,
    config,
    source: metadata.source,
    recoveryMessage,
    art:
      metadata.format === 2 && metadata.artwork !== undefined
        ? settings(metadata.artwork)
        : undefined,
  };
}
export function unpack(root, data) {
  return readBackup(root, data).rows;
}
function save(root, before, after, recoveryMessage, art, restore) {
  const file = (r) => "records/" + r.id + ".json";
  const changed = after.filter(
    (r) =>
      restore ||
      JSON.stringify(r) !== JSON.stringify(before.find((b) => b.id === r.id)),
  );
  const removed = before.filter((r) => !after.some((a) => a.id === r.id));
  for (const r of [...changed, ...removed]) {
    safe(root, file(r));
    if (
      changed.includes(r) &&
      (!restore ||
        !before.some((v) => JSON.stringify(v) === JSON.stringify(r))) &&
      Object.values(r).some(
        (v) =>
          typeof v === "string" &&
          /(?:[a-z]:[\\/]|\\\\[^\\]+\\|\/(?:home|Users)\/)/i.test(
            v.replace(/https?:\/\//g, ""),
          ),
      )
    )
      throw Error("Remove absolute paths before saving");
  }
  fs.mkdirSync(safe(root, "backups"), { recursive: true });
  atomic(
    root,
    "backups/" + Date.now() + "-" + randomUUID() + ".json",
    json(before),
  );
  if (revision(readRecords(root)) !== revision(before))
    throw Error("Concurrent edit. Reload first.");
  const undo = [];
  try {
    function replace(n, write) {
      const p = safe(root, n),
        old = fs.existsSync(p) ? fs.readFileSync(p) : null;
      write();
      undo.push(() => (old ? atomic(root, n, old) : fs.unlinkSync(p)));
    }
    if (art) replace("artwork.local", () => saveArtwork(root, art));
    if (restore?.config)
      replace("protection.local", () =>
        atomic(root, "protection.local", JSON.stringify(restore.config)),
      );
    if (recoveryMessage !== undefined && recoveryMessage !== message(root))
      replace("recovery.local", () =>
        atomic(root, "recovery.local", json(recoveryMessage)),
      );
    for (const r of [...changed, ...removed]) {
      const n = file(r),
        p = safe(root, n),
        old = fs.existsSync(p) ? fs.readFileSync(p) : null;
      if (removed.includes(r)) fs.unlinkSync(p);
      else atomic(root, n, restore?.files[n] ?? json(r));
      undo.push(() => (old ? atomic(root, n, old) : fs.unlinkSync(p)));
    }
    if (restore) {
      if (
        revision(checked(readRecords(root))) !== revision(after) ||
        (restore.source && source(root) !== restore.source)
      )
        throw Error(
          "Restored data differs. Reverting to your previous library.",
        );
      restore.validate?.();
    }
    context(root, true);
  } catch (e) {
    const failed = [];
    for (const revert of undo.reverse())
      try {
        revert();
      } catch (error) {
        failed.push(error);
      }
    if (failed.length)
      throw Error(
        "Recovery could not finish. Stop editing and use the pre-restore safety backup in a clean Studio copy.",
      );
    throw e;
  }
}
export function gate(hosts) {
  return (req, res, next) => {
    if (
      !hosts.includes(req.headers.host) ||
      (req.headers.origin &&
        req.headers.origin !== "http://" + req.headers.host) ||
      req.headers["sec-fetch-site"] === "cross-site"
    )
      return res.sendStatus(403);
    if (
      req.method !== "GET" &&
      (req.method !== "POST" ||
        (!req.is("application/json") &&
          !(
            req.is("application/octet-stream") &&
            /^\/(api\/)?art\/transfer$/.test(req.path)
          )) ||
        req.headers["x-studio"] !== "local" ||
        !req.headers.origin)
    )
      return res.sendStatus(403);
    next();
  };
}
function inspectPath(root, folder, name) {
  if (!name) return "No path";
  const relative = name.replaceAll("\\", "/");
  if (
    !/^[\w .-]+(?:\/[\w .-]+)*\.(?:glb|gltf|png|webp|jpg|jpeg|blend|tscn|tres|obj|fbx|wav|ogg|svg)$/i.test(
      relative,
    )
  )
    return "Unsupported path";
  let p = path.resolve(root, "..");
  for (const part of [folder, ...relative.split("/")]) {
    if (
      part.endsWith(".") ||
      part.endsWith(" ") ||
      /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)
    )
      return "Invalid path";
    p = path.join(p, part);
    const stat = fs.lstatSync(p, { throwIfNoEntry: false });
    if (!stat) return part === folder ? "Folder unavailable" : "Missing file";
    if (stat.isSymbolicLink()) return "Link refused";
  }
  return fs.statSync(p).isFile() ? "Source present" : "Missing file";
}
export function api(root, hosts, options = {}) {
  const manager = protection(
    root,
    { backup, read: readBackup, source, important },
    options,
  );
  if (options.schedule) manager.start();
  const app = express();
  app.use(gate(hosts), express.json({ limit: "90mb" }), (_, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    });
    next();
  });
  app.use(manager.guard);
  app.get("/source", (req, res) => {
    const n = req.query.name;
    if (!archive(root).includes(n)) return res.sendStatus(404);
    res.sendFile(safe(root, n), { dotfiles: "allow" });
  });
  app.get("/backup", (_, res) => {
    const b = backup(root);
    readBackup(root, b);
    res.attachment(filename("Manual")).send(b);
  });
  app.get("/export/:name", (req, res) => {
    if (!["START_NEW_CHAT.md", "FULL_CONTEXT.md"].includes(req.params.name))
      return res.sendStatus(404);
    res.download(safe(root, req.params.name), req.params.name, {
      dotfiles: "allow",
    });
  });
  app.get("/assets", (_, res) => {
    res.json(
      Object.fromEntries(
        readRecords(root)
          .filter((r) => r.kind === "asset")
          .map((r) => [
            r.id,
            ["Art", "Game"].map((folder) =>
              inspectPath(root, folder, r[folder.toLowerCase() + "Path"]),
            ),
          ]),
      ),
    );
  });
  function exportStatus(records) {
    try {
      checked(records);
      return context(root, false, records);
    } catch (e) {
      return { warning: e.message, stale: true, lastExport: lastExport(root) };
    }
  }
  app.get("/export-status", (_, res) => {
    const records = readRecords(root);
    res.json({ version: revision(records), ...exportStatus(records) });
  });
  app.get("/state", (_, res) => {
    const records = readRecords(root);
    res.json({
      records,
      version: revision(records),
      sources: archive(root),
      recoveryMessage: message(root),
      defaultMessage,
      ...exportStatus(records),
    });
  });
  managementRoutes(app, root, save, checked, () => manager.create("PreChange"));
  manager.routes(app);
  importRoutes(app, root);
  app.get("/art-guide", (_, res) =>
    res.json({ guides: artwork(root).guides, standardGuide }),
  );
  app.get("/export-guide", (_, res) => {
    res.attachment("ARTWORK_GUIDE.md").send(Buffer.from(projectGuide(root)));
  });
  app.get("/chat-documents", (_, res) => {
    const status = exportStatus(readRecords(root));
    if (status.stale)
      return res
        .status(409)
        .send(
          "The documents have changed. Choose Refresh documents and try again.",
        );
    const files = { "ARTWORK_GUIDE.md": Buffer.from(projectGuide(root)) };
    for (const name of ["START_NEW_CHAT.md", "FULL_CONTEXT.md"])
      files[name] = fs.readFileSync(safe(root, name));
    res.attachment("Dave-ChatGPT-documents.zip").send(pack(files));
  });
  app.post("/art/guide", (req, res) => {
    const value = validateGuide(req.body.text),
      state = artwork(root);
    if ((state.guides.at(-1) ?? null) !== req.body.previous)
      throw Error("Artwork guide changed. Reopen the preview.");
    if (state.guides.at(-1) !== value) {
      const before = readRecords(root);
      save(root, before, before, undefined, {
        ...state,
        guides: [...state.guides, value],
      });
    }
    res.json({ ok: true });
  });
  mediaRoutes(app, root);
  artRoutes(app, root);
  app.post("/:action", async (req, res) => {
    const before = readRecords(root),
      { version, rows, zip, preview, digest } = req.body;
    if (version !== revision(before))
      return res
        .status(409)
        .send("Records changed. Copy your draft and reload before saving.");
    const action = req.params.action;
    if (action === "export") {
      const status = context(root, true, checked(before));
      return res.json({ ok: true, version, ...status });
    }
    if (action === "message") {
      if (message(root) !== req.body.previous)
        return res
          .status(409)
          .send("Recovery message changed. Copy your draft and reload first.");
      const value = messageSchema.safeParse(req.body.message);
      if (!value.success)
        throw Error("Enter a recovery message of up to 50,000 characters.");
      atomic(root, "recovery.local", json(value.data));
      return res.json({ ok: true });
    }
    let after, recoveryMessage, art, restore, original, zipDigest;
    if (action === "restore") {
      const bytes = req.body.id
        ? manager.download(req.body.id)
        : Buffer.from(zip, "base64");
      original = source(root);
      zipDigest = hash(bytes);
      restore = readBackup(root, bytes, preview === true);
      ({ rows: after, recoveryMessage, art } = restore);
    } else {
      if (
        !["save", "create", "import", "catalogue", "associate"].includes(
          action,
        ) ||
        !Array.isArray(rows) ||
        !rows.length
      )
        throw Error("Expected a JSON array of records");
      const map = new Map(before.map((r) => [r.id, r])),
        seen = new Set();
      for (const row of rows) {
        const old = map.get(row.id);
        if (seen.has(row.id) || (action === "create" && old))
          throw Error("Duplicate ID");
        if (action === "save" && !old) throw Error("No such record");
        seen.add(row.id);
        const now = new Date().toISOString();
        map.set(row.id, {
          ...old,
          ...row,
          ...((action === "create" && row.kind === "idea") ||
          (!old && action !== "import" && row.kind === "asset")
            ? { created: now }
            : {}),
          ...(action === "import" ? {} : { updated: now }),
        });
      }
      if (action === "associate") validateAssociation(root, before, rows);
      after = checked([...map.values()]);
      const scanned = new Set(
        action === "catalogue"
          ? discover(root, before).groups.flatMap((g) => g.paths)
          : [],
      );
      for (const input of rows) {
        const r = map.get(input.id),
          old = before.find((b) => b.id === input.id);
        if (r.kind !== "asset") continue;
        if (
          action === "catalogue" &&
          r.media?.some(
            (f) =>
              !filesFor(old || {}).some((v) => v.path === f.path) &&
              !scanned.has(f.path),
          )
        )
          throw Error("File unavailable or already indexed. Scan again.");
        if (action === "catalogue" && old && old.kind !== "asset")
          throw Error("ID in use");
        if (
          action === "catalogue" &&
          !old &&
          r.media?.some((f) =>
            before.some(
              (x) =>
                x.kind === "asset" &&
                filesFor(x).some((y) => y.path === f.path),
            ),
          )
        )
          throw Error("File already associated. Scan again.");
        if (
          JSON.stringify(old?.appearanceReviews || []) !==
            JSON.stringify(r.appearanceReviews || []) ||
          !!old?.visuallyApproved !== !!r.visuallyApproved
        )
          throw Error("Use the asset review action to record approval.");
        const nested = [
          r.assetNotes,
          r.assetDescription,
          r.tags,
          r.media,
          r.appearanceReviews,
          req.body.review,
          r.variantGroup,
          r.assetCategory,
        ];
        if (
          /(?:[a-z]:[\\/]|\\\\\\\\|\/(?:home|Users)\/|data:image\/[^;]+;base64,)/i.test(
            JSON.stringify(nested).replace(/https?:\/\//gi, ""),
          )
        )
          throw Error("Remove absolute paths and embedded media before saving");
        if (req.body.uploads?.length) {
          if (rows.length !== 1 || !["create", "save"].includes(action))
            throw Error("Choose one asset");
          await upload(root, r, old, req.body.uploads);
        }
        if (req.body.review) {
          if (action !== "save" || rows.length !== 1)
            throw Error("Review one existing asset");
          const { result, notes, version, screenshots } = req.body.review;
          const entry = {
            result,
            notes,
            version,
            screenshots,
            date: new Date().toISOString(),
            reviewer: "Simon",
            digest: await modelDigest(root, r, true),
          };
          if (
            screenshots?.some(
              (p) =>
                !filesFor(r).some(
                  (f) => f.role === "Screenshot" && f.path === p,
                ),
            )
          )
            throw Error("Choose screenshots from this asset");
          const history =
            r.appearanceReviews ||
            (old?.visuallyApproved
              ? [
                  {
                    result: "Approved",
                    notes: "Earlier visual approval retained from Studio.",
                  },
                ]
              : []);
          r.appearanceReviews = [...history, entry];
          r.modelChanged = false;
          r.visuallyApproved = result === "Approved";
        }
        if (action !== "import") {
          const { assets, files } = await checkFiles(root, [r]);
          const known = new Set(r.verifiedPaths || []);
          for (const [p, m] of Object.entries(files))
            if (m.status === "Available") known.add(p);
          r.verifiedPaths = [...known];
          r.missingFiles = assets[r.id].missing;
          if (assets[r.id].changed !== undefined)
            r.modelChanged = assets[r.id].changed;
        }
      }
      checked(after);
    }
    if (["import", "restore"].includes(action)) {
      const expected =
        action === "restore"
          ? hash(
              json({
                original,
                zipDigest,
                revision: revision(after),
                current: message(root),
                art,
                prior: artwork(root),
                recoveryMessage,
              }),
            )
          : revision(after);
      if (preview)
        return res.json({
          after,
          digest: expected,
          recoveryMessage,
          ...(action === "restore" && {
            currentMessage: message(root),
            archiveCount: archive(root).length,
            archiveChanges: restore.differences,
            missing: [
              ...new Set(
                after
                  .filter((r) => r.kind === "asset")
                  .flatMap((r) => filesFor(r).map((f) => f.path))
                  .filter(
                    (p) =>
                      p.startsWith("Art/") &&
                      [
                        "Folder unavailable",
                        "Missing file",
                        "Link refused",
                      ].includes(inspectPath(root, "Art", p.slice(4))),
                  ),
              ),
            ],
            policyChange:
              restore.config &&
              JSON.stringify(restore.config) !== JSON.stringify(policy(root))
                ? restore.config
                : null,
            guidesChanged:
              !!art &&
              JSON.stringify(art.guides) !==
                JSON.stringify(artwork(root).guides),
            artworkChange:
              art && JSON.stringify(art) !== JSON.stringify(artwork(root))
                ? art
                : null,
          }),
        });
      if (digest !== expected) throw Error("Preview this version first");
    }
    if (restore) {
      const point = manager.create("PreRestore");
      if (point.source !== original || source(root) !== original)
        throw Error("Studio changed. Preview again.");
      restore.point = point;
      restore.validate = () => {
        options.validateRestore?.();
        manager.restored();
      };
    } else if (action === "import") manager.create("PreImport");
    else if (
      rows.length > 1 ||
      action === "catalogue" ||
      rows.some((r) => r.archived === true)
    )
      manager.create("PreChange");
    if (restore) {
      const marker = safe(root, ".local/restore-pending.json");
      fs.writeFileSync(
        marker,
        json({ point: restore.point.id, name: restore.point.name, original }),
        { flag: "wx", flush: true },
      );
      try {
        save(root, before, after, recoveryMessage, art, restore);
      } catch (e) {
        if (source(root) === original) fs.unlinkSync(marker);
        throw e;
      }
      fs.unlinkSync(marker);
    } else save(root, before, after, recoveryMessage, art);

    res.json({ ok: true });
  });
  app.use((err, req, res, next) =>
    res
      .status(400)
      .send(
        err.code
          ? "File or request error " + err.code
          : String(err.message).replace(/[A-Za-z]:[\\/].*/, "local file"),
      ),
  );
  return app;
}
