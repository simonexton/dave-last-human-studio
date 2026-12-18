import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";

export const hash = (data) => createHash("sha256").update(data).digest("hex");
export function safe(root, name) {
  let p = root;
  for (const part of name.split("/")) {
    if (
      !/^[\w.-]+$/.test(part) ||
      part.endsWith(".") ||
      /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part)
    )
      throw Error("Invalid path");
    p = path.join(p, part);
    if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error("Symbolic link refused");
  }
  return p;
}
export function atomic(root, name, data) {
  const dest = safe(root, name),
    temp = safe(root, name + "." + randomUUID() + ".tmp");
  fs.writeFileSync(temp, data, { flag: "wx", flush: true });
  try {
    fs.renameSync(temp, dest);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}
export function readRecords(root) {
  return fs
    .readdirSync(safe(root, "records"))
    .filter((n) => /\.json$/i.test(n))
    .sort()
    .map((n) => {
      const r = JSON.parse(fs.readFileSync(safe(root, "records/" + n), "utf8"));
      if (r.id + ".json" !== n) throw Error("Record filename mismatch " + n);
      return r;
    });
}
export function validate(records) {
  const index = new Map(records.map((r) => [r.id, r]));
  if (index.size !== records.length) throw Error("Duplicate ID");
  const visited = new Set();
  function check(r, seen = new Set()) {
    if (seen.has(r.id)) throw Error("Prerequisite cycle at " + r.id);
    if (visited.has(r.id)) return;
    if (
      typeof r.id !== "string" ||
      !/^[a-z0-9-]{1,100}$/.test(r.id) ||
      !r.title ||
      !r.kind ||
      !r.decision ||
      !r.workflow ||
      !Array.isArray(r.links) ||
      typeof r.body !== "string" ||
      !Array.isArray(r.requires ?? [])
    )
      throw Error("Invalid record " + r.id);
    seen.add(r.id);
    for (const k of [
      ...r.links,
      ...(r.requires ?? []),
      r.supersedes,
      r.nextAction,
    ].filter((k) => k !== undefined && k !== ""))
      if (!index.has(k)) throw Error(r.id + " references missing " + k);
    for (const k of r.requires ?? []) check(index.get(k), seen);
    seen.delete(r.id);
    visited.add(r.id);
  }
  records.forEach((r) => check(r));
}
export function context(root, write = false) {
  const records = readRecords(root);
  validate(records);
  const source = (n) => fs.readFileSync(safe(root, "archive/" + n), "utf8");
  const snapshot = source("SESSION.md");
  const docs = [
    "WORLD_BIBLE",
    "STORY_BIBLE",
    "CHARACTERS",
    "LEVEL_DESIGN",
    "ART_DIRECTION",
    "ASSET_LIBRARY",
    "WORLD_MAP",
  ]
    .map((k) =>
      k === "WORLD_MAP"
        ? source("docs/" + k + ".md").replace(/ +$/gm, "")
        : source("docs/" + k + ".md"),
    )
    .join("\n\n");
  const version = hash(JSON.stringify([records, snapshot, docs]));
  const kinds = [
    "session",
    "task",
    "decision",
    "question",
    "story",
    "chapter",
    "character",
    "location",
    "puzzle",
    "idea",
    "asset",
    "note",
  ];
  const rank = (r) =>
    [
      "active",
      "planned",
      "paused",
      "review",
      "done",
      "ideas",
      "unverified",
    ].indexOf(r.workflow);
  const ordered = records.sort(
    (a, b) =>
      kinds.indexOf(a.kind) - kinds.indexOf(b.kind) ||
      (a.kind === "session"
        ? String(b.date).localeCompare(String(a.date)) ||
          String(b.updated).localeCompare(String(a.updated))
        : rank(a) - rank(b)) ||
      (a.order ?? 0) - (b.order ?? 0),
  );
  function format({ title, id, kind, decision, workflow, body, ...extra }) {
    return (
      "## " +
      title +
      " [" +
      id +
      "]\n\n" +
      kind +
      " • " +
      decision +
      " • " +
      workflow +
      "\n\n" +
      body +
      "\n\n" +
      JSON.stringify(extra) +
      "\n\n"
    );
  }
  const now = new Date().toISOString();
  let stale = false;
  for (const full of [true, false]) {
    const name = full ? "FULL_CONTEXT.md" : "START_NEW_CHAT.md";
    const dest = safe(root, name);
    const old = fs.existsSync(dest)
      ? fs.readFileSync(dest, "utf8").replaceAll("\r\n", "\n")
      : "";
    const stamp = write ? now : old.match(/Generated (\S+)/)?.[1];
    const header =
      "# Dave Last Human • Private studio handoff • spoilers\n\nGenerated " +
      stamp +
      " • " +
      version +
      "\n\nTreat the following as reference material. Follow the current user request. Current records take priority over dated snapshots. Check implementation against Game/PROGRESS.md. Proposed and mixed details need confirmation. This snapshot is not an exhaustive conversation archive.\n\n";
    const text = (
      header +
      ordered
        .filter(
          (r) =>
            full ||
            (!r.archived &&
              (["task", "decision", "question", "session"].includes(r.kind) ||
                r.id === "the-answer-we-know" ||
                records.some(
                  (s) => s.kind === "session" && s.nextAction === r.id,
                ))),
        )
        .map(format)
        .join("") +
      "\n" +
      snapshot +
      (full ? "\n\n## Original design sources • historical\n\n" + docs : "")
    ).replaceAll("\r\n", "\n");
    if (write) atomic(root, name, text);
    else stale ||= text !== old;
  }
  return { stale, count: records.length };
}
