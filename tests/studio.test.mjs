import { beforeAll, afterAll, it, expect } from "vitest";
import { fixture, serve, studio } from "./fixture.mjs";
import fs from "node:fs";
import path from "node:path";
import { zipSync } from "fflate";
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
