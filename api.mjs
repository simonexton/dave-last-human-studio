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
      const name = dir + "/" + d.name;
      safe(root, name);
      return d.isDirectory() ? archive(root, name) : [name];
    });
}
function pack(files) {
  return Buffer.from(zipSync(files, { level: 0, mtime: new Date(2000, 0, 1) }));
}
export function backup(root) {
  const files = {
    "studio.json": Buffer.from(
      json({
        format: 2,
        created: new Date().toISOString(),
        recoveryMessage: message(root),
      }),
    ),
  };
  for (const n of [
    ...archive(root),
    ...checked(readRecords(root)).map((r) => "records/" + r.id + ".json"),
  ])
    files[n] = fs.readFileSync(safe(root, n));
  return pack(files);
}
function readBackup(root, data) {
  const allowed = new Set(archive(root)),
    seen = new Set();
  let total = 0;
  const files = unzipSync(new Uint8Array(data), {
    filter: (f) => {
      if (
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
  for (const name of allowed)
    if (
      !fs.readFileSync(safe(root, name)).equals(files[name] ?? new Uint8Array())
    )
      throw Error(
        "Historical sources differ. Recover in a separate matching Studio copy.",
      );
  const parse = (n) => JSON.parse(Buffer.from(files[n]).toString("utf8"));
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
  return { rows, recoveryMessage };
}
export function unpack(root, data) {
  return readBackup(root, data).rows;
}
function save(root, before, after, recoveryMessage) {
  const file = (r) => "records/" + r.id + ".json";
  const changed = after.filter(
    (r) =>
      JSON.stringify(r) !== JSON.stringify(before.find((b) => b.id === r.id)),
  );
  const removed = before.filter((r) => !after.some((a) => a.id === r.id));
  for (const r of [...changed, ...removed]) {
    safe(root, file(r));
    if (
      changed.includes(r) &&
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
    if (recoveryMessage !== undefined && recoveryMessage !== message(root)) {
      const old = message(root);
      atomic(root, "recovery.local", json(recoveryMessage));
      undo.push(() => atomic(root, "recovery.local", json(old)));
    }
    for (const r of [...changed, ...removed]) {
      const n = file(r),
        p = safe(root, n),
        old = fs.existsSync(p) ? fs.readFileSync(p) : null;
      if (removed.includes(r)) fs.unlinkSync(p);
      else atomic(root, n, json(r));
      undo.push(() => (old ? atomic(root, n, old) : fs.unlinkSync(p)));
    }
    context(root, true);
  } catch (e) {
    for (const revert of undo.reverse()) revert();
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
        !req.is("application/json") ||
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
export function api(root, hosts) {
  const app = express();
  app.use(gate(hosts), express.json({ limit: "90mb" }), (_, res, next) => {
    res.set({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    });
    next();
  });
  app.get("/source", (req, res) => {
    const n = req.query.name;
    if (!archive(root).includes(n)) return res.sendStatus(404);
    res.sendFile(safe(root, n), { dotfiles: "allow" });
  });
  app.get("/backup", (_, res) =>
    res.attachment("Studio-" + Date.now() + ".zip").send(backup(root)),
  );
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
  app.post("/:action", (req, res) => {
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
    let after, recoveryMessage;
    if (action === "restore") {
      ({ rows: after, recoveryMessage } = readBackup(
        root,
        Buffer.from(zip, "base64"),
      ));
    } else {
      if (
        !["save", "create", "import"].includes(action) ||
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
        map.set(row.id, {
          ...old,
          ...row,
          ...(action === "import" ? {} : { updated: new Date().toISOString() }),
        });
      }
      after = checked([...map.values()]);
    }
    if (["import", "restore"].includes(action)) {
      const expected =
        action === "restore"
          ? hash(
              json({
                revision: revision(after),
                current: message(root),
                recoveryMessage,
              }),
            )
          : revision(after);
      if (preview)
        return res.json({
          after,
          digest: expected,
          recoveryMessage,
          ...(action === "restore" && { currentMessage: message(root) }),
        });
      if (digest !== expected) throw Error("Preview this version first");
    }
    save(root, before, after, recoveryMessage);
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
