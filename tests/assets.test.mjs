import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import sharp from "sharp";
import { it, expect } from "vitest";
import { unzipSync } from "fflate";
import { studio, serve } from "./fixture.mjs";
import { readRecords, hash } from "../scripts/library.mjs";
import { filesFor, progress, pictures } from "../ui/catalog.mjs";
import { thumbnail, discover, checkFiles } from "../media.mjs";

it("separates planning, approval, integration and verified issues", () => {
  const r = { kind: "asset", decision: "historical", workflow: "unverified" };
  expect(progress(r)).toEqual(["Planning list"]);
  expect(progress({ ...r, production: true })).toEqual([
    "All assets",
    "To create",
  ]);
  expect(progress({ ...r, workflow: "review", inEngine: true })).toEqual([
    "All assets",
    "In game",
    "Awaiting review",
  ]);
  expect(
    progress(
      { ...r, inEngine: true, visuallyApproved: true },
      { changed: true },
    ),
  ).toContain("Awaiting review");
  expect(pictures({ ...r, artPath: "a/Materials/normal.png" })).toEqual([]);
});
it("protects originals and handles scan, validation, approval, ZIP recovery and rechecks", async () => {
  fs.mkdirSync(path.join(studio, ".local"), { recursive: true });
  const temp = fs.mkdtempSync(path.join(studio, ".local/asset-test-")),
    root = path.join(temp, "Studio");
  fs.mkdirSync(path.join(root, "records"), { recursive: true });
  fs.cpSync(path.join(studio, "archive"), path.join(root, "archive"), {
    recursive: true,
  });
  const server = await serve(root);
  const get = async (n) => (await fetch(server.origin + "/api/" + n)).json();
  async function post(n, body, code = 200) {
    const response = await fetch(server.origin + "/api/" + n, {
      method: "POST",
      headers: {
        origin: server.origin,
        "x-studio": "local",
        "content-type": "application/json",
      },
      body: JSON.stringify({ version: (await get("state")).version, ...body }),
    });
    if (response.status !== code)
      throw Error(n + " " + response.status + " " + (await response.text()));
    return response;
  }
  const r = {
    kind: "asset",
    id: "test-lamp",
    title: "Lamp",
    workflow: "ideas",
    links: [],
    body: "",
    decision: "proposed",
    source: "Simon — Asset Library",
    custom: { revision: 7 },
  };
  const current = () => readRecords(root)[0];
  const image = async (format, background) => ({
    role: "Reference",
    name: "Lamp." + format,
    data: (
      await sharp({
        create: { width: 820, height: 500, channels: 3, background },
      })
        .toFormat(format)
        .toBuffer()
    ).toString("base64"),
  });
  try {
    const uploads = await Promise.all([
      image("png", "red"),
      image("jpeg", "green"),
      image("webp", "blue"),
      image("png", "yellow"),
    ]);
    const create = { rows: [r], uploads };
    await post("create", create, 400);
    expect(readRecords(root)).toEqual([]);
    const art = path.join(temp, "Art");
    fs.mkdirSync(art);
    fs.mkdirSync(path.join(temp, "Game"));
    for (const bad of [
      { name: "../test.png" },
      { name: "file.txt" },
      { name: "lamp.jpg" },
      { data: "aGVsbG8=" },
    ])
      await post(
        "create",
        { rows: [r], uploads: [{ ...uploads[0], ...bad }] },
        400,
      );
    expect(fs.readdirSync(art)).toEqual([]);
    await post("create", create);
    const media = current().media;
    assert.equal(media.length, 4);
    for (const [i, f] of media.entries())
      assert.deepEqual(
        fs.readFileSync(path.join(temp, f.path)),
        Buffer.from(uploads[i].data, "base64"),
      );
    await post("save", { rows: [current()], uploads: [uploads[0]] }, 400);
    const thumb = await thumbnail(root, media[0].path);
    expect((await sharp(fs.readFileSync(thumb)).metadata()).width).toBe(600);
    fs.unlinkSync(thumb);
    expect(fs.existsSync(await thumbnail(root, media[0].path))).toBe(true);
    const out = await post("artwork", {
      id: r.id,
      paths: media.map((f) => f.path),
    });
    const zip = unzipSync(new Uint8Array(await out.arrayBuffer()));
    const entries = JSON.parse(
      Buffer.from(zip["manifest.json"]).toString(),
    ).manifest;
    expect(entries.length).toBe(4);
    for (const f of entries) expect(hash(zip[f.entry])).toBe(f.sha256);
    await post(
      "save",
      {
        rows: [
          {
            id: r.id,
            media: [{ path: "Art/../Game/x.png", role: "Reference" }],
          },
        ],
      },
      400,
    );
    expect(
      (await fetch(server.origin + "/api/media?id=test-lamp&p=Art/secret.png"))
        .status,
    ).toBe(404);
    fs.mkdirSync(path.join(art, "Lamp"));
    fs.mkdirSync(path.join(art, ".git"));
    fs.writeFileSync(path.join(art, ".git/ignored.glb"), "ignored");
    const model = path.join(art, "Lamp/Lamp.glb");
    fs.writeFileSync(model, "model 1");
    const before = readRecords(root);
    const scan = discover(root, before);
    expect(scan.groups.length).toBe(1);
    expect(scan.groups[0].id).toBe(r.id);
    assert.deepEqual(readRecords(root), before);
    await post("catalogue", {
      rows: [
        {
          ...current(),
          media: [
            ...media,
            { path: "Art/Lamp/Lamp.glb", role: "Source model" },
          ],
        },
      ],
    });
    expect(discover(root, readRecords(root)).groups).toEqual([]);
    await post("save", {
      rows: [{ id: r.id, inEngine: true, workflow: "review" }],
    });
    expect(progress(current())).toContain("Awaiting review");
    await post("save", {
      rows: [current()],
      review: { result: "Approved", version: "1", notes: "Reviewed" },
    });
    fs.utimesSync(model, new Date(), new Date());
    const check = async () =>
      (await checkFiles(root, readRecords(root), true)).assets[r.id];
    expect((await check()).changed).toBe(false);
    fs.writeFileSync(model, "model 2");
    expect((await check()).changed).toBe(true);
    await post("save", {
      rows: [current()],
      review: { result: "Needs changes", notes: "Try again" },
    });
    expect(current().appearanceReviews.length).toBe(2);
    expect(progress(current())).toContain("In progress");
    const suggestion = { rows: [{ id: r.id, assetNotes: "Updated" }] };
    const { digest } = await (
      await post("import", { ...suggestion, preview: true })
    ).json();
    await post("import", { ...suggestion, digest });
    expect(current().media.slice(0, 4)).toEqual(media);
    expect(current().custom.revision).toBe(7);
    expect(
      fs.readFileSync(path.join(root, "FULL_CONTEXT.md"), "utf8"),
    ).toContain("Try again");
    const snapshot = current();
    const backup = Buffer.from(
      await (await fetch(server.origin + "/api/backup")).arrayBuffer(),
    ).toString("base64");
    await post("save", {
      rows: [{ id: r.id, media: [], unlinked: media.map((f) => f.path) }],
    });
    expect(fs.existsSync(path.join(temp, media[0].path))).toBe(true);
    const preview = await (
      await post("restore", { zip: backup, preview: true })
    ).json();
    await post("restore", { zip: backup, digest: preview.digest });
    expect(current()).toEqual(snapshot);
    fs.unlinkSync(model);
    expect((await check()).missing).toContain("Art/Lamp/Lamp.glb");
    fs.renameSync(art, path.join(temp, "Offline"));
    expect((await check()).missing).toEqual([]);
    fs.symlinkSync(path.join(temp, "Game"), art, "junction");
    await post(
      "save",
      { rows: [current()], uploads: [await image("png", "black")] },
      400,
    );
    assert.deepEqual(fs.readdirSync(path.join(temp, "Game")), []);
    fs.unlinkSync(art);
  } finally {
    await server.stop();
    fs.rmSync(temp, { recursive: true, maxRetries: 5 });
  }
}, 60000);
