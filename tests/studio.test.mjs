import { beforeAll, afterAll, it, expect } from "vitest";
import { fixture, serve, studio } from "./fixture.mjs";
import fs from "node:fs";
import path from "node:path";
import { zipSync, unzipSync } from "fflate";
import { readRecords, context, safe } from "../scripts/library.mjs";
import { unpack } from "../api.mjs";
let root, server;
beforeAll(async () => {
  root = fixture();
  server = await serve(root);
});
afterAll(async () => {
  await server.stop();
  fs.rmSync(root, { recursive: true });
});
const get = (n) => fetch(server.origin + "/api/" + n);
const state = () => get("state").then((r) => r.json());
async function post(n, body, headers = {}) {
  const { origin } = server;
  return fetch(origin + "/api/" + n, {
    method: "POST",
    headers: {
      origin,
      "Content-Type": "application/json",
      "X-Studio": "local",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}
it("validates links and version and rejects duplicate IDs, unsafe requests and cycles", async () => {
  const { version, records } = await state();
  const rows = [records[0]];
  expect((await post("create", { version, rows })).status).toBe(400);
  expect(
    (await post("save", { version, rows: [...rows, ...rows] })).status,
  ).toBe(400);
  expect(
    await (
      await post("save", { version, rows: [{ id: "pump", requires: ["tea"] }] })
    ).text(),
  ).toContain("cycle");
  expect(
    await (
      await post("save", { version, rows: [{ id: "pump", links: ["absent"] }] })
    ).text(),
  ).toContain("missing");
  expect(
    (await post("save", { version, rows }, { origin: "https://example.org" }))
      .status,
  ).toBe(403);
  expect(
    (await post("save", { version, rows }, { "X-Studio": "" })).status,
  ).toBe(403);
  expect((await get("source?name=../package.json")).status).toBe(404);
  expect(() => safe(root, "../bad")).toThrow();
  expect((await state()).version).toBe(version);
});
it("persists board order independently of decisions, retains unknown fields and archive links, blocks stale saves", async () => {
  const { version } = await state();
  const originalLinks = readRecords(root).find((r) => r.id === "hedges").links;
  expect(originalLinks).toContain("trees");
  expect(
    (
      await post("save", {
        version,
        rows: [
          { id: "hedges", boardOrder: 0, extra: { abc: 1 } },
          { id: "dressing", boardOrder: 1 },
        ],
      })
    ).status,
  ).toBe(200);
  expect(
    (await post("save", { version, rows: [{ id: "hedges", title: "stale" }] }))
      .status,
  ).toBe(409);
  for (const archived of [true, false]) {
    expect(
      (
        await post("save", {
          version: (await state()).version,
          rows: [{ id: "hedges", archived }],
        })
      ).status,
    ).toBe(200);
    expect(readRecords(root).find((r) => r.id === "hedges")).toMatchObject({
      archived,
      decision: "proposed",
      links: originalLinks,
      extra: { abc: 1 },
      boardOrder: 0,
    });
  }
  expect(readRecords(root).find((r) => r.id === "dressing").boardOrder).toBe(1);
  expect(fs.readFileSync(path.join(root, "records/trees.json"))).toEqual(
    fs.readFileSync(path.join(studio, "records/trees.json")),
  );
});
it("previews chat changes, exports new decisions and sessions and detects stale handoffs", async () => {
  const { version } = await state();
  const rows = [
    {
      id: "decision-test",
      title: "New direction",
      body: "Rationale here",
      decision: "proposed",
      kind: "decision",
      links: [],
      workflow: "ideas",
      source: "review",
    },
    {
      id: "session-test",
      title: "Closing today",
      date: "2026-12-18",
      body: "Session notes",
      kind: "session",
      links: [],
      nextAction: "recovery",
      decision: "working",
      workflow: "done",
    },
  ];
  const { digest } = await (
    await post("import", { rows, version, preview: true })
  ).json();
  expect((await state()).version).toBe(version);
  expect((await post("import", { rows, version, digest })).status).toBe(200);
  for (const file of ["START_NEW_CHAT.md", "FULL_CONTEXT.md"]) {
    const md = await (await get("export/" + file)).text();
    expect(md).toContain("New direction");
    expect(md).toContain("Closing today");
  }
  expect(context(root).stale).toBe(false);
  fs.appendFileSync(path.join(root, "START_NEW_CHAT.md"), "stale");
  expect(context(root).stale).toBe(true);
});
it("rejects unsafe ZIPs and restores all IDs and fields into a separate Studio after preview", async () => {
  const copy = fixture();
  const old = server;
  try {
    const bytes = Buffer.from(await (await get("backup")).arrayBuffer());
    const zip = bytes.toString("base64");
    expect(() =>
      unpack(copy, zipSync({ "../evil": new Uint8Array() })),
    ).toThrow();
    const rows = readRecords(root);
    server = await serve(copy);
    const { version } = await state();
    const { digest } = await (
      await post("restore", { version, zip, preview: true })
    ).json();
    expect((await state()).version).toBe(version);
    expect((await post("restore", { version, zip, digest })).status).toBe(200);
    expect(readRecords(copy)).toEqual(rows);
  } finally {
    if (server !== old) await server.stop();
    server = old;
    fs.rmSync(copy, { recursive: true });
  }
}, 30000);

it("keeps the last successful pair and counts across edits, failures and recovery", async () => {
  const { version, records } = await state();
  const generated = await (await post("export", { version })).json();
  expect(generated.lastExport.count).toBe(records.length);
  expect(generated.lastExport.briefCount).toBeLessThan(records.length);
  const full = await (await get("export/FULL_CONTEXT.md")).text();
  const brief = await (await get("export/START_NEW_CHAT.md")).text();
  for (const md of [full, brief]) {
    expect(md).toContain(generated.lastExport.generated);
    expect(md).toContain("[trees]");
    expect(md).toContain("Integration live");
    expect(md).toContain("Confirmed decisions");
  }
  expect(brief).not.toContain("completion unknown");
  expect(full.indexOf("Historical appendix")).toBeGreaterThan(
    full.indexOf("[trees]"),
  );
  expect(full.indexOf("completion unknown")).toBeGreaterThan(
    full.indexOf("Historical appendix"),
  );
  const extra = path.join(root, "records", "external-edit.json");
  const stamp = path.join(root, "exports.local");
  const saved = fs.readFileSync(stamp);
  try {
    fs.writeFileSync(
      extra,
      JSON.stringify({ ...records[0], id: "external-edit" }),
    );
    const status = await (await get("export-status")).json();
    expect(status.stale).toBe(true);
    expect(status.lastExport).toEqual(generated.lastExport);
    expect((await post("export", { version })).status).toBe(409);
    // Block the final metadata write to exercise rollback of both documents.
    fs.unlinkSync(stamp);
    fs.mkdirSync(stamp);
    expect((await post("export", { version: status.version })).ok).toBe(false);
    expect(await (await get("export/FULL_CONTEXT.md")).text()).toBe(full);
    expect(await (await get("export/START_NEW_CHAT.md")).text()).toBe(brief);
    expect((await state()).lastExport).toEqual(generated.lastExport);
  } finally {
    if (fs.statSync(stamp).isDirectory()) fs.rmdirSync(stamp);
    fs.writeFileSync(stamp, saved);
    fs.unlinkSync(extra);
  }
  expect((await state()).stale).toBe(false);
});

it("previews prompt-only changes, blocks stale approvals and preserves the prompt for v1", async () => {
  const { version, defaultMessage } = await state();
  const custom = "Simon’s personal handoff\n\nSecond paragraph.";
  const edit = (previous, message) =>
    post("message", { version, previous, message });
  expect(defaultMessage).toContain("Read all three attached Studio documents");
  expect(defaultMessage).toContain(
    "outstanding approvals and recommended next step.",
  );
  expect(defaultMessage).not.toContain("BEGIN RECOVERY MESSAGE");
  expect((await edit(null, " ")).ok).toBe(false);
  expect((await edit(null, custom)).ok).toBe(true);
  expect((await edit(null, "stale")).status).toBe(409);
  const bytes = Buffer.from(await (await get("backup")).arrayBuffer());
  const files = unzipSync(bytes);
  expect(
    JSON.parse(Buffer.from(files["studio.json"]).toString()),
  ).toMatchObject({ format: 2, recoveryMessage: custom });
  expect(files["archive/SESSION.md"]).toBeDefined();
  expect(files["FULL_CONTEXT.md"]).toBeUndefined();
  const zip = bytes.toString("base64");
  const preview = async (zip) =>
    (await post("restore", { version, zip, preview: true })).json();
  expect((await edit(custom, null)).ok).toBe(true);
  const first = await preview(zip);
  expect(first.currentMessage).toBeNull();
  expect(first.recoveryMessage).toBe(custom);
  expect((await state()).recoveryMessage).toBeNull();
  expect((await edit(null, "Another edit")).ok).toBe(true);
  expect(
    (await post("restore", { version, zip, digest: first.digest })).ok,
  ).toBe(false);
  const { digest } = await preview(zip);
  expect((await post("restore", { version, zip, digest })).ok).toBe(true);
  expect((await state()).recoveryMessage).toBe(custom);
  files["studio.json"] = Buffer.from(JSON.stringify({ format: 1 }));
  const legacy = Buffer.from(
    zipSync(files, { level: 0, mtime: new Date(2000, 0, 1) }),
  ).toString("base64");
  const old = await preview(legacy);
  expect(old.recoveryMessage).toBeUndefined();
  expect(
    (await post("restore", { version, zip: legacy, digest: old.digest })).ok,
  ).toBe(true);
  expect((await state()).recoveryMessage).toBe(custom);
  expect((await state()).version).toBe(version);
}, 30000);

it("merges idea suggestions, exports relationships and restores the reviewed ZIP without losing metadata", async () => {
  const before = await state();
  const idea = {
    id: "temporary-import",
    title: "Imported idea",
    kind: "idea",
    body: "",
    decision: "proposed",
    workflow: "ideas",
    ideaCategory: "Gameplay",
    ideaStage: "exploring",
    source: "ChatGPT suggestion",
    links: ["dave", "village-green"],
    requires: ["nigel"],
    category: "system",
    custom: { revision: 3 },
  };
  async function apply(action, payload) {
    const version = (await state()).version;
    const preview = await post(action, { ...payload, version, preview: true });
    expect(preview.ok).toBe(true);
    const { digest } = await preview.json();
    expect((await post(action, { ...payload, digest, version })).ok).toBe(true);
  }
  await apply("import", { rows: [idea] });
  const zip = Buffer.from(await (await get("backup")).arrayBuffer()).toString(
    "base64",
  );
  await apply("import", {
    rows: [
      { id: idea.id, ideaCategory: "Fun interactions", ideaStage: "parked" },
    ],
  });
  expect((await state()).records.find((r) => r.id === idea.id)).toEqual({
    ...idea,
    ideaCategory: "Fun interactions",
    ideaStage: "parked",
  });
  for (const file of ["START_NEW_CHAT.md", "FULL_CONTEXT.md"]) {
    const handoff = await (await get("export/" + file)).text();
    expect(handoff).toContain(
      '"ideaCategory":"Fun interactions","ideaStage":"parked"',
    );
    expect(handoff).toContain(
      '"links":["dave","village-green"],"requires":["nigel"]',
    );
  }
  await apply("restore", { zip });
  const after = await state();
  expect(after.records.find((r) => r.id === idea.id)).toEqual(idea);
  expect(after.records.filter((r) => r.id !== idea.id)).toEqual(before.records);
  expect(
    (
      await post("import", {
        version: after.version,
        preview: true,
        rows: [{ id: idea.id, ideaStage: "approved" }],
      })
    ).ok,
  ).toBe(false);
}, 30000);
