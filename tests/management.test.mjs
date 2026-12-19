import { it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { sandbox, chair, wall } from "./manageFixture.mjs";
import { artwork, saveArtwork } from "../scripts/art-settings.mjs";
import { hash, readRecords } from "../scripts/library.mjs";
import { tree } from "../art-storage.mjs";
import { recover } from "../management.mjs";
const env = "Art/Environment",
  camp = env + "/Campsite";
it("moves, renames, duplicates, versions, archives, bins and restores exact bytes with conflicts", async () => {
  const { file, write, root, get, post, preview, apply, close } =
    await sandbox();
  try {
    const src = chair + 1,
      original = tree(file(src), true);
    const renamed = env + "/Daves_Folding_Deckchair_V1";
    await apply({ action: "rename", path: src, name: path.basename(renamed) });
    await apply({ action: "move", path: renamed, parent: camp });
    const moved = camp + "/" + path.basename(renamed);
    expect(tree(file(moved), true)).toEqual(original);
    await apply({ action: "duplicate", path: moved });
    expect(tree(file(camp + "/Daves_Folding_Deckchair_Copy"), true)).toEqual(
      original,
    );
    const next = await apply({
      action: "version",
      path: wall,
      mode: "artwork",
    });
    expect(next.to).toBe(wall.slice(0, -1) + "3");
    expect(fs.existsSync(file(next.to + "/Source"))).toBe(false);
    expect(fs.existsSync(file(next.to + "/CODEX.md"))).toBe(true);
    const blank = await apply({ action: "version", path: wall, mode: "empty" });
    expect(fs.readdirSync(file(blank.to))).toEqual([]);
    await apply({ action: "archive", path: moved });
    expect(artwork(root).management.archived).toContain(moved);
    await apply({ action: "unarchive", path: moved });
    await apply({ action: "bin", path: moved });
    let item = (await (await get("art/bin")).json()).items[0];
    const restore = { id: item.id, action: "restore" };
    expect(
      (
        await get(
          "art/file?path=Art/.studio-art-bin/" +
            item.id +
            "/item&mode=download",
        )
      ).ok,
    ).toBe(false);
    expect(JSON.stringify(await (await get("art")).json())).not.toContain(
      ".studio-art-bin",
    );
    await apply(restore);
    expect(tree(file(moved), true)).toEqual(original);
    await apply({ action: "bin", path: moved });
    item = (await (await get("art/bin")).json()).items[0];
    write(moved + "/mine.md", "leave alone");
    await expect(apply({ action: "restore", id: item.id })).rejects.toThrow();
    const result = await apply({
      action: "restore",
      asVersion: true,
      id: item.id,
    });
    expect(tree(file(result.to), true)).toEqual(original);
    expect(fs.readFileSync(file(moved + "/mine.md"), "utf8")).toBe(
      "leave alone",
    );
    await apply({ action: "bin", path: result.to });
    item = (await (await get("art/bin")).json()).items[0];
    const del = { action: "delete", id: item.id, permanent: true };
    await expect(apply(del)).rejects.toThrow();
    await apply({ ...del, confirmName: path.basename(result.to) });
    expect((await (await get("art/bin")).json()).items).toEqual([]);
    write(env + "/pic.png", "pixels");
    await apply({
      action: "rename",
      path: env + "/pic.png",
      name: "image.png",
    });
    await apply({ action: "move", path: env + "/image.png", parent: camp });
    expect(fs.readFileSync(file(camp + "/image.png"), "utf8")).toBe("pixels");
    const conflict = { action: "move", path: camp + "/image.png", parent: env };
    const check = await preview(conflict);
    write(env + "/IMAGE.PNG", "important");
    expect(
      (
        await post("art/manage", {
          ...conflict,
          confirmed: true,
          review: check.review,
        })
      ).ok,
    ).toBe(false);
  } finally {
    await close();
  }
}, 40000);
it("preserves associations, protects approvals and validates resource and path boundaries", async () => {
  const { root, art, file, write, apply, preview, post, close } =
    await sandbox();
  try {
    const p = chair + 1,
      photo = p + "/Design/Concept.png";
    const r = readRecords(root).find(
      (v) =>
        v.kind === "asset" &&
        !v.inEngine &&
        !v.visuallyApproved &&
        !v.appearanceReviews?.length &&
        v.decision !== "approved",
    );
    const target = path.join(root, "records", r.id + ".json");
    Object.assign(r, {
      media: [{ path: photo, role: "Reference" }],
      artPath: photo.slice(4),
      cover: photo,
      artFiles: [photo.slice(4)],
      appearanceReviews: [{ result: "Needs changes", screenshots: [photo] }],
    });
    fs.writeFileSync(target, JSON.stringify(r));
    saveArtwork(root, {
      packages: [p],
      guides: [],
      production: {
        [p]: {
          preferred: p + "/Source/Chair.glb",
          overrides: { schemaVersion: 1, category: "furniture" },
        },
      },
    });
    await expect(apply({ action: "bin", path: p })).rejects.toThrow();
    const { to } = await apply({ action: "move", path: p, parent: camp });
    const record = JSON.parse(fs.readFileSync(target));
    expect(record.cover).toBe(to + "/Design/Concept.png");
    expect(record.media[0].path).toBe(record.cover);
    expect(record.artFiles[0]).toBe(record.cover.slice(4));
    expect(record.appearanceReviews[0].screenshots[0]).toBe(record.cover);
    expect(artwork(root).production[to].preferred).toBe(
      to + "/Source/Chair.glb",
    );
    record.visuallyApproved = true;
    fs.writeFileSync(target, JSON.stringify(record));
    await expect(
      apply({ action: "move", path: to, parent: env }),
    ).rejects.toThrow();
    for (const name of [
      "..",
      "a/b",
      "con.txt",
      "nul",
      "bad:thing",
      "x.",
      "",
      "a\\b",
      "Wall_2.11.1_V3",
    ])
      await expect(
        apply({ action: "rename", path: wall, name }),
      ).rejects.toThrow();
    for (const name of [
      "Art",
      "Art/../Game",
      "Art/.studio-art-bin",
      "Game",
      "Art//Environment",
    ])
      await expect(preview({ action: "bin", path: name })).rejects.toThrow();
    await expect(
      apply({ action: "move", path: wall, parent: wall + "/Tripo" }),
    ).rejects.toThrow();
    await expect(
      apply({ action: "bin", path: wall + "/CODEX.md" }),
    ).rejects.toThrow();
    write(env + "/Vehicles/ref.gltf", "{}");
    write(env + "/Vehicles/a.png", "x");
    await expect(
      apply({ action: "bin", path: env + "/Vehicles/a.png" }),
    ).rejects.toThrow();
    fs.linkSync(file(photo.replace(p, to)), file(env + "/shared.png"));
    await expect(
      preview({ action: "bin", path: env + "/shared.png" }),
    ).rejects.toThrow();
    fs.symlinkSync(root, path.join(art, "outside"), "junction");
    await expect(
      preview({ action: "bin", path: "Art/outside" }),
    ).rejects.toThrow();
  } finally {
    await close();
  }
}, 30000);
it("reverses an interrupted move and restores management preferences without moving external content", async () => {
  const { root, file, apply, post, get, close } = await sandbox();
  try {
    const original = chair + 2,
      to = camp + "/" + path.basename(original);
    const expected = tree(file(original), true);
    const j = {
      action: "move",
      original,
      to,
      expected,
      before: hash(JSON.stringify([readRecords(root), artwork(root)])),
    };
    fs.mkdirSync(path.join(root, ".local"), { recursive: true });
    fs.writeFileSync(
      path.join(root, ".local", "art-operation.json"),
      JSON.stringify(j),
    );
    fs.renameSync(file(original), file(to));
    recover(root);
    expect(tree(file(original), true)).toEqual(expected);
    await apply({ action: "current", path: chair + 1 });
    await apply({ action: "archive", path: chair + 2 });
    const saved = artwork(root);
    const zip = Buffer.from(await (await get("backup")).arrayBuffer()).toString(
      "base64",
    );
    await apply({ action: "unarchive", path: chair + 2 });
    const version = (await (await get("state")).json()).version;
    const result = await (
      await post("restore", { zip, version, preview: true })
    ).json();
    expect(
      (await post("restore", { zip, version, digest: result.digest })).ok,
    ).toBe(true);
    expect(artwork(root)).toEqual(saved);
    expect(tree(file(original), true)).toEqual(expected);
  } finally {
    await close();
  }
}, 30000);

it("rejects stale previews and altered bin files and restores a single original", async () => {
  const { file, write, get, preview, apply, close } = await sandbox();
  try {
    const p = camp + "/Notes.md";
    write(p, "First draft");
    const rename = { action: "rename", path: p, name: "New.md" };
    const plan = await preview(rename);
    write(p, "Changed since preview");
    await expect(preview({ ...rename, review: plan.review, confirmed: true }))
      .rejects.toThrow(/changed/i);
    expect(fs.existsSync(file(camp + "/New.md"))).toBe(false);
    await apply({ action: "duplicate", path: p });
    expect(fs.readFileSync(file(camp + "/Notes_Copy.md"), "utf8")).toBe("Changed since preview");
    await apply({ action: "bin", path: p });
    const { id } = (await (await get("art/bin")).json()).items[0];
    const stored = "Art/.studio-art-bin/" + id + "/item";
    write(stored, "Tampered");
    await expect(preview({ action: "restore", id })).rejects.toThrow(/changed/i);
    write(stored, "Changed since preview");
    await apply({ action: "restore", id });
    expect(fs.readFileSync(file(p), "utf8")).toBe("Changed since preview");
  } finally {
    await close();
  }
});
