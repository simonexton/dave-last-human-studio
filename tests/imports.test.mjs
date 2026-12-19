import { it, expect } from "vitest";
import { setup, triangle } from "./productionFixture.mjs";
import { zipSync } from "fflate";
import fs from "node:fs";
import path from "node:path";
import { artwork } from "../scripts/art-settings.mjs";
import { readRecords } from "../scripts/library.mjs";
const archive = (files) => Buffer.from(zipSync(files));
const text = Buffer.from("Fixture data");
it("checks ZIP inventory, corruption, limits, links, versions, rollback and independent guide backup", async () => {
  const { post, get, root, art, temp, close } = await setup();
  const before = readRecords(root);
  async function inspect(data, ok = false) {
    const { id } = await (
      await post("art/begin", {
        kind: "zip",
        files: [{ name: "Demo.zip", size: data.length }],
      })
    ).json();
    const response = await post("art/transfer?id=" + id, data);
    if (ok && !response.ok) throw Error(await response.text());
    expect(response.ok).toBe(ok);
    return ok ? { id, ...(await response.json()) } : null;
  }
  try {
    for (const p of [
      "../outside.txt",
      "C:/folder/x.md",
      "/file.md",
      "\\\\unc\\a.txt",
      "aux.txt",
      "a:b.txt",
      "foo./n.txt",
      "a\\b.txt",
      "a.ps1",
      "inner.zip",
      "node_modules/script.txt",
    ])
      await inspect(archive({ [p]: text }));
    for (const pair of [
      ["A.md", "a.MD"],
      ["a/b.txt", "A/c.md"],
      ["a.md", "a.md/c.txt"],
    ])
      await inspect(archive({ [pair[0]]: text, [pair[1]]: text }));
    const special = archive({ "link.txt": text });
    special.writeUInt32LE(0xa1ff0000, special.indexOf("PK\x01\x02") + 38);
    await inspect(special);
    const encrypted = archive({ "test.txt": text });
    encrypted[encrypted.indexOf("PK\x01\x02") + 8] |= 1;
    await inspect(encrypted);
    await inspect(archive({ "huge.txt": Buffer.alloc(1024 * 1024, 97) }));
    await inspect(
      archive(
        Object.fromEntries(
          Array.from({ length: 1001 }, (_, i) => [i + ".txt", text]),
        ),
      ),
    );
    expect(
      (
        await post("art/begin", {
          kind: "zip",
          files: [{ name: "a.zip", size: 501 * 1024 ** 2 }],
        })
      ).ok,
    ).toBe(false);
    for (const p of ["..", "CON", "bad.", "bad/name", "a:b", "bad\\name"])
      expect((await post("art/mkdir", { parent: "Art", name: p })).ok).toBe(
        false,
      );
    const real = path.join(temp, "outside");
    fs.mkdirSync(real);
    fs.symlinkSync(real, path.join(art, "Escape"), "junction");
    expect(
      (await post("art/mkdir", { parent: "Art/Escape", name: "no" })).ok,
    ).toBe(false);
    expect(fs.readdirSync(real)).toEqual([]);
    const sample = archive({
      "Wall_2.11.1_V2/CODEX.md": text,
      "Wall_2.11.1_V2/Source/model.glb": triangle(),
      "__MACOSX/._thing": text,
      ".DS_Store": text,
    });
    const pack = await inspect(sample, true);
    expect(pack.name).toBe("Wall_2.11.1_V2");
    const save = async (p) =>
      post("art/finish", { id: p.id, name: p.name, parent: "Art" });
    expect(fs.existsSync(path.join(art, pack.name))).toBe(false);
    expect((await save(pack)).ok).toBe(true);
    const again = await inspect(sample, true);
    expect(
      await (
        await post("art/check", {
          id: again.id,
          parent: "Art",
          name: again.name,
        })
      ).json(),
    ).toMatchObject({ identical: true, suggestion: "Wall_2.11.1_V3" });
    expect((await save(again)).ok).toBe(false);
    const bad = await inspect(
      archive({ "first.txt": text, "model.glb": text }),
      true,
    );
    expect((await save(bad)).ok).toBe(false);
    const corrupt = archive({ "a.txt": text });
    corrupt[30 + "a.txt".length] ^= 1;
    expect((await save(await inspect(corrupt, true))).ok).toBe(false);
    expect(fs.existsSync(path.join(art, "Demo"))).toBe(false);
    const missing = await inspect(
      archive({
        "model.gltf": Buffer.from(
          JSON.stringify({
            asset: { version: "2.0" },
            meshes: [{}],
            buffers: [{ uri: "data.bin", byteLength: 12 }],
          }),
        ),
      }),
      true,
    );
    expect(await (await save(missing)).text()).toMatch(/Missing dependency/);
    const nested = await inspect(
      archive({
        "model.gltf": Buffer.from(
          JSON.stringify({
            asset: { version: "2.0" },
            meshes: [{}],
            buffers: [{ uri: "data/model.bin", byteLength: 12 }],
          }),
        ),
        "data/model.bin": Buffer.alloc(12),
        "Materials/wood.mtl": Buffer.from("newmtl Wood\n"),
        "mesh.obj": Buffer.from(
          "mtllib Materials/wood.mtl\nv 0 0 0\nf 1 1 1\n",
        ),
      }),
      true,
    );
    expect((await save(nested)).ok).toBe(true);
    expect(
      fs.readFileSync(path.join(art, "Demo", "data", "model.bin")),
    ).toEqual(Buffer.alloc(12));
    const malformed = archive({ "broken.png": text });
    await inspect(malformed);
    const shortened = archive({ "notes.txt": text });
    await inspect(shortened.subarray(0, shortened.length - 6));
    const tooLarge = await post("art/begin", {
      kind: "files",
      files: [{ name: "huge.glb", size: 1024 ** 3 + 1 }],
    });
    expect(tooLarge.ok).toBe(false);
    const large = await (
      await post("art/begin", {
        kind: "files",
        files: [{ name: "master.glb", size: 300 * 1024 ** 2 }],
      })
    ).json();
    expect(large.id).toBeTruthy();
    await post("art/cancel", { id: large.id });
    const cancelled = await inspect(sample, true);
    await post("art/cancel", { id: cancelled.id });
    const failed = await (
      await post("art/begin", {
        kind: "files",
        files: [{ name: "a.md", size: 100 }],
      })
    ).json();
    expect((await post("art/transfer?id=" + failed.id, text)).ok).toBe(false);
    const list = ["new.txt", "existing.txt"].map((name) => ({
      name,
      size: text.length,
    }));
    fs.writeFileSync(path.join(art, "existing.txt"), "original");
    const { id } = await (
      await post("art/begin", { kind: "files", files: list })
    ).json();
    for (const f of list)
      expect((await post("art/transfer?id=" + id, text)).ok).toBe(true);
    expect((await post("art/finish", { id, parent: "Art", name: "" })).ok).toBe(
      false,
    );
    expect(fs.existsSync(path.join(art, "new.txt"))).toBe(false);
    expect(fs.readFileSync(path.join(art, "existing.txt"), "utf8")).toBe(
      "original",
    );
    expect(fs.readdirSync(path.join(root, ".local", "imports"))).toEqual([]);
    expect(artwork(root).guides).toEqual([]);
    for (const [previous, txt] of [
      [null, "first"],
      ["first", "second"],
    ])
      expect((await post("art/guide", { previous, text: txt })).ok).toBe(true);
    const backup = Buffer.from(
      await (await get("backup")).arrayBuffer(),
    ).toString("base64");
    const state = await (await get("state")).json();
    await post("art/guide", { previous: "second", text: "third" });
    const restore = { version: state.version, zip: backup };
    const preview = await (
      await post("restore", { ...restore, preview: true })
    ).json();
    expect(preview.artworkChange.guides).toEqual(["first", "second"]);
    expect(
      (await post("restore", { ...restore, digest: preview.digest })).ok,
    ).toBe(true);
    expect(artwork(root)).toEqual({
      guides: ["first", "second"],
      packages: ["Art/" + pack.name, "Art/Demo"],
    });
    expect(readRecords(root)).toEqual(before);
  } finally {
    await close();
  }
}, 30000);

it("streams a GLB larger than the interactive preview limit and preserves its bytes", async () => {
  const { post, art, close } = await setup();
  try {
    const bytes = triangle(65 * 1024 ** 2);
    bytes[bytes.length - 1] = 77;
    const { id } = await (
      await post("art/begin", {
        kind: "files",
        files: [{ name: "master.glb", size: bytes.length }],
      })
    ).json();
    expect((await post("art/transfer?id=" + id, bytes)).ok).toBe(true);
    expect(
      (await post("art/finish", { id, parent: "Art", name: "Source" })).ok,
    ).toBe(true);
    expect(
      fs.readFileSync(path.join(art, "Source", "master.glb")).equals(bytes),
    ).toBe(true);
  } finally {
    await close();
  }
}, 30000);
