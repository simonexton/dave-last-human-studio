import { it, expect } from "vitest";
import { setup, triangle } from "./productionFixture.mjs";
import fs from "node:fs";
import path from "node:path";
import { zipSync } from "fflate";
import { inspect } from "../model-inspection.mjs";
import { artwork } from "../scripts/art-settings.mjs";
import { config, recommend, advice } from "../ui/tripo.mjs";
const example = fs.readFileSync(new URL("../TRIPO.json", import.meta.url));
it("checks the Tripo schema, precedence and configurable budget boundaries", () => {
  const deck = "Art/Environment/Daves_Deckchair_V1";
  const settings = recommend(deck);
  expect(settings.targetTriangles.maximum).toBe(15000);
  for (const [count, tone] of [
    [0, "green"],
    [8992, "green"],
    [15000, "green"],
    [15001, "amber"],
    [30000, "red"],
    [undefined, "grey"],
  ])
    expect(advice(count, settings)[0]).toBe(tone);
  const f = config(JSON.parse(example));
  expect(recommend(deck, f).targetTriangles.maximum).toBe(12000);
  const custom = recommend(deck, f, {
    redMultiplier: 1.5,
    targetTriangles: { maximum: 6000 },
  });
  expect(advice(9000, custom)[0]).toBe("red");
  expect(recommend("Art/Unknown").category).toBeUndefined();
  expect(config({ schemaVersion: 1 })).toBeTruthy();
  for (const bad of [
    null,
    [],
    { schemaVersion: 2 },
    { exec: "run" },
    { category: "constructor" },
    { suggestedFilename: "../test.glb" },
    { targetTriangles: { minimum: 4, maximum: 3 } },
    { textureResolution: -1 },
    { pbr: "yes" },
    { notes: ["<script>"] },
  ]) {
    expect(() =>
      config(
        bad === null || Array.isArray(bad) ? bad : { schemaVersion: 1, ...bad },
      ),
    ).toThrow();
  }
});
function change(edit) {
  const b = triangle(),
    len = b.readUInt32LE(12);
  const doc = JSON.parse(b.subarray(20, 20 + len));
  edit(doc);
  const json = JSON.stringify(doc);
  const data = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4));
  const out = Buffer.concat([b.subarray(0, 20), data, b.subarray(20 + len)]);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(data.length, 12);
  return out;
}
it("counts triangle lists, strips, fans and mesh instances, invalidates on change and declines unsupported data", async () => {
  const { art, close } = await setup();
  const file = path.join(art, "Example.glb");
  const read = async (edit) => {
    fs.writeFileSync(file, change(edit));
    return inspect({ file, st: fs.statSync(file) });
  };
  try {
    expect(await read(() => {})).toMatchObject({
      triangles: 1,
      vertices: 3,
      unique: 1,
    });
    expect(
      await read((d) => {
        d.nodes.push({ mesh: 0 });
        d.scenes[0].nodes.push(1);
      }),
    ).toMatchObject({ triangles: 2, unique: 1, instances: 2 });
    for (const mode of [4, 5, 6, 1]) {
      const m = await read((d) => {
        const p = d.meshes[0].primitives[0];
        delete p.indices;
        p.mode = mode;
        d.bufferViews[0].byteLength = 72;
        d.accessors[0].count = 6;
      });
      expect(m.triangles).toBe(mode === 4 ? 2 : mode === 1 ? 0 : 4);
    }
    for (const edit of [
      (d) => (d.accessors[2].count = 4),
      (d) => (d.nodes[0].children = [0]),
      (d) =>
        (d.meshes[0].primitives[0].extensions = {
          KHR_draco_mesh_compression: {},
        }),
      (d) => (d.meshes[0].primitives[0].mode = 7),
      (d) => (d.accessors[0].count = 2),
    ]) {
      expect((await read(edit)).triangles).toBeUndefined();
    }
  } finally {
    await close();
  }
});
it("imports only validated root TRIPO.json, restores project budgets and preferred models and rejects stale writes", async () => {
  const { art, root, post, get, close } = await setup();
  async function pack(files) {
    const bytes = Buffer.from(zipSync(files));
    const { id } = await (
      await post("art/begin", {
        kind: "zip",
        files: [{ name: "Chair.zip", size: bytes.length }],
      })
    ).json();
    const result = await post("art/transfer?id=" + id, bytes);
    if (!result.ok) return false;
    return (await post("art/finish", { id, parent: "Art", name: "Chair" })).ok;
  }
  try {
    for (const [name, bytes] of [
      ["anything.json", example],
      ["TRIPO.json", Buffer.from("{}")],
      ["TRIPO.json", Buffer.from("{")],
      ["Design/TRIPO.json", example],
      ["TRIPO.json", Buffer.alloc(32769)],
    ])
      expect(
        await pack({ [name]: bytes, "CODEX.md": Buffer.from("safe") }),
      ).toBe(false);
    expect(fs.existsSync(path.join(art, "Chair"))).toBe(false);
    expect(
      await pack({
        "Chair/TRIPO.json": example,
        "Chair/Source/Chair.glb": triangle(),
      }),
    ).toBe(true);
    const dir = "Art/Chair",
      model = dir + "/Source/Chair.glb";
    const read = async () =>
      await (await post("art/production", { dir, model })).json();
    const update = async (change, revision) =>
      (await post("art/production", { dir, change, revision })).ok;
    const initial = await read();
    expect(initial.settings.targetTriangles.maximum).toBe(12000);
    expect(await update({ preferred: "Art/other.glb" }, initial.revision)).toBe(
      false,
    );
    expect(await update({ preferred: model }, initial.revision)).toBe(true);
    expect(await update({ preferred: model }, initial.revision)).toBe(false);
    expect(
      await update(
        {
          project: {
            category: "furniture",
            value: {
              schemaVersion: 1,
              redMultiplier: 3,
              targetTriangles: { minimum: 6000, maximum: 9000 },
            },
          },
        },
        (await read()).revision,
      ),
    ).toBe(true);
    expect((await read()).settings.targetTriangles.maximum).toBe(12000);
    expect(
      await update(
        { overrides: { schemaVersion: 1, targetTriangles: { maximum: 5000 } } },
        (await read()).revision,
      ),
    ).toBe(true);
    const before = artwork(root);
    const zip = Buffer.from(await (await get("backup")).arrayBuffer()).toString(
      "base64",
    );
    const { version } = await (await get("state")).json();
    expect(
      await update(
        { overrides: { schemaVersion: 1 } },
        (await read()).revision,
      ),
    ).toBe(true);
    const preview = await (
      await post("restore", { version, zip, preview: true })
    ).json();
    expect(preview.artworkChange).toEqual(before);
    expect(
      (await post("restore", { version, zip, digest: preview.digest })).ok,
    ).toBe(true);
    expect(artwork(root)).toEqual(before);
    expect((await read()).settings.targetTriangles.maximum).toBe(5000);
    expect(fs.readFileSync(path.join(art, "Chair", "TRIPO.json"))).toEqual(
      example,
    );
  } finally {
    await close();
  }
}, 30000);
