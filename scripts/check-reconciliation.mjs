// Optional, read-only audit with both siblings available. The exporter stays portable.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readRecords, validate } from "./library.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const records = readRecords(root);
validate(records);
const stages = new Map();
const files = new Set();
const problems = [];

function checkFile(id, name) {
  if (files.has(name)) return;
  const [repo, ...parts] = name.split("/");
  if (!["Art", "Game", "archive"].includes(repo) || !parts.length)
    throw Error(`Unexpected evidence root on ${id}`);
  let current = repo === "archive" ? root : path.dirname(path.resolve(root));
  for (const part of [repo, ...parts]) {
    if (!/^[\p{L}\p{N}_ .,’()-]+$/u.test(part) || /[. ]$/.test(part) ||
        /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part))
      throw Error(`Unsafe evidence path on ${id}`);
    current = path.join(current, part);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink()) {
      problems.push(`${id} missing or linked file — ${name}`);
      return;
    }
  }
  if (!fs.statSync(current).isFile()) problems.push(`${id} expected file — ${name}`);
  else files.add(name);
}

for (const r of records) {
  if (r.stage) {
    if (stages.has(r.stage))
      problems.push(`Repeated stage ${r.stage} on ${stages.get(r.stage)} and ${r.id}`);
    stages.set(r.stage, r.id);
    if (!r.implementation || !r.visualReview)
      problems.push(`Missing delivery or review status on ${r.id}`);
  }
  for (const ids of [r.links, r.requires ?? []]) {
    if (ids.includes(r.id) || new Set(ids).size !== ids.length)
      problems.push(`Self-reference or repeated edge on ${r.id}`);
  }
  for (const repo of ["art", "game"]) {
    const folder = repo === "art" ? "Art" : "Game";
    for (const file of [r[repo + "Path"], ...(r[repo + "Files"] ?? [])])
      if (file) checkFile(r.id, folder + "/" + file);
  }
  for (const name of r.evidence ?? []) checkFile(r.id, name);
  for (const name of [r.source, r.currentSource])
    if (/^(Art|Game|archive)\/.+\.(md|png|gd|tscn|godot|tres)$/i.test(name))
      checkFile(r.id, name);
}
console.log(`${records.length} records, ${stages.size} stages, ${files.size} distinct files checked`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
}
