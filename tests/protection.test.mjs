import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { it, expect } from "vitest";
import { fixture, serve } from "./fixture.mjs";
import { protection, defaults, schedule, expired } from "../protection.mjs";
import { backup, readBackup, source } from "../api.mjs";
import { readRecords } from "../scripts/library.mjs";
import { saveArtwork, artwork } from "../scripts/art-settings.mjs";
import { zipSync, unzipSync } from "fflate";
const codec = { backup, read: readBackup, source };
async function testStudio(fn) {
  const temp = fixture(),
    root = path.join(temp, "Studio");
  fs.mkdirSync(root);
  fs.renameSync(path.join(temp, "records"), path.join(root, "records"));
  fs.cpSync(path.join(temp, "archive"), path.join(root, "archive"), {
    recursive: true,
    filter: (p) => !p.endsWith(".png"),
  });
  let clock = new Date(2026, 11, 19, 11);
  const options = {
    now: () => clock,
    choose: async () => path.join(temp, "Independent"),
    validateRestore: () => {},
  };
  const server = await serve(root, {
    ...options,
    choose: () => options.choose(),
    validateRestore: () => options.validateRestore(),
  });
  const get = (n) => fetch(server.origin + "/api/" + n);
  const post = (n, body = {}) =>
    fetch(server.origin + "/api/" + n, {
      method: "POST",
      headers: {
        Origin: server.origin,
        "Content-Type": "application/json",
        "X-Studio": "local",
      },
      body: JSON.stringify(body),
    });
  const manager = () => protection(root, codec, options);
  try {
    await fn({
      root,
      temp,
      manager,
      get,
      post,
      options,
      advance: (h) => (clock = new Date(+clock + h * 3600000)),
    });
  } finally {
    await server.stop();
    fs.rmSync(temp, { recursive: true });
  }
}
it(
  "checks scheduled changes, missed runs, interrupted staging and consistent snapshots",
  () =>
    testStudio(async ({ root, manager, advance }) => {
      const m = manager();
      m.tick();
      expect(m.status().level).toBe("green");
      advance(2);
      manager().tick();
      expect(m.status().items).toHaveLength(1);
      fs.writeFileSync(
        path.join(root, "recovery.local"),
        JSON.stringify("Changed"),
      );
      expect(m.status().changed).toBe(true);
      advance(48);
      manager().tick();
      expect(m.status().items).toHaveLength(2);
      const f = path.join(root, ".local", "backup-history.json");
      const s = JSON.parse(fs.readFileSync(f));
      s.job = { pid: 9999999, id: randomUUID() };
      fs.writeFileSync(f, JSON.stringify(s));
      const stage = path.join(s.folder, "." + s.job.id + ".tmp");
      fs.writeFileSync(stage, "interrupted");
      manager().tick();
      expect(fs.existsSync(stage)).toBe(false);
      expect(m.status().level).toBe("red");
      const bad = protection(root, { ...codec, source: () => "different" });
      expect(() => bad.create()).toThrow("changed");
      expect(m.status().items).toHaveLength(2);
      m.create();
      expect(manager().status().items[0].keep).toBe(true);
      for (const frequency of ["Hourly", "SixHours", "Daily", "Weekly"])
        expect(
          new Date(schedule({ ...defaults, frequency }, new Date())) >
            new Date(),
        ).toBe(true);
      expect(schedule({ ...defaults, frequency: "Disabled" }, new Date())).toBe(
        null,
      );
    }),
  45000,
);
it(
  "requires native selection, rejects junctions and Art, and blocks imports on disconnect",
  () =>
    testStudio(async ({ temp, root, post, get, options, manager }) => {
      const m = manager();
      m.create();
      const pick = options.choose,
        d = await pick();
      fs.mkdirSync(d);
      fs.mkdirSync(path.join(temp, "Art"));
      const shortcut = path.join(temp, "shortcut");
      fs.symlinkSync(d, shortcut, "junction");
      for (const name of ["Art", "shortcut", "Studio"]) {
        options.choose = async () => path.join(temp, name);
        expect((await post("protection/choose")).ok).toBe(false);
      }
      options.choose = pick;
      expect((await post("protection/choose", { path: "../Game" })).ok).toBe(
        true,
      );
      expect(m.status().folder).toBe(d);
      expect((await post("protection/test")).ok).toBe(true);
      fs.renameSync(d, d + "-away");
      expect(m.status().level).toBe("amber");
      const { version } = await (await get("state")).json(),
        rows = [{ id: "hedges", title: "Disposable change" }];
      const { digest } = await (
        await post("import", { rows, version, preview: true })
      ).json();
      const initial = source(root);
      expect((await post("import", { rows, version, digest })).ok).toBe(false);
      expect(source(root)).toBe(initial);
      expect(m.status().folder).toBe(d);
      fs.renameSync(d + "-away", d);
      expect((await post("import", { rows, version, digest })).ok).toBe(true);
      expect(m.status().items[0].type).toBe("PreImport");
      expect((await post("protection/default")).ok).toBe(true);
    }),
  45000,
);
it(
  "retains protected history and requires consent, a replacement and confirmation",
  () =>
    testStudio(async ({ manager, post, get }) => {
      const m = manager(),
        v = m.create(),
        params = { id: v.id, name: v.name, confirm: true };
      const del = () => post("protection/delete", params);
      expect((await del()).ok).toBe(false);
      await post("protection/keep", { id: v.id, keep: false });
      expect((await del()).ok).toBe(false);
      const p = {
        ...defaults,
        hourly: 1,
        daily: 1,
        weekly: 1,
        monthly: 1,
        safety: 1,
      };
      const policy = { policy: p, enable: true, confirm: true };
      expect((await post("protection/settings", policy)).ok).toBe(false);
      const review = await (await post("protection/preview", policy)).json();
      expect(
        (await post("protection/settings", { ...policy, token: review.token }))
          .ok,
      ).toBe(true);
      const held = m.create();
      expect(
        (await post("protection/label", { id: held.id, label: "Chapter one" }))
          .ok,
      ).toBe(true);
      expect(manager().status().items[0].label).toBe("Chapter one");
      expect(m.status().items.some((x) => x.id === v.id)).toBe(false);
      const a = m.create("Automatic");
      m.create("Automatic");
      expect(m.status().items.some((x) => x.id === a.id)).toBe(false);
      expect(m.status().items.some((x) => x.id === held.id)).toBe(true);
      const last = m.status().items[0];
      expect(
        (await post("protection/delete", { id: last.id, name: last.name })).ok,
      ).toBe(false);
      expect(
        (
          await post("protection/delete", {
            id: last.id,
            name: last.name,
            confirm: true,
          })
        ).ok,
      ).toBe(true);
      expect((await get("protection/download/" + held.id)).ok).toBe(true);
      const fake = Array.from({ length: 60 }, (_, i) => ({
        ...held,
        keep: i === 54,
        id: String(i),
        available: true,
        created: new Date(Date.UTC(2026, 11, 20 - i)).toISOString(),
        type: "Automatic",
      }));
      expect(
        expired(fake, defaults).some((x) => x.keep || Number(x.id) < 24),
      ).toBe(false);
    }),
  45000,
);
it(
  "verifies downloads, restores settings without external files, rejects tampering and rolls back a failed restore",
  () =>
    testStudio(async ({ root, temp, get, post, manager, options }) => {
      const dir = "Art/Campsite_V1";
      const art = {
        guides: ["First", "Second"],
        packages: [dir],
        production: {
          [dir]: {
            preferred: dir + "/model.glb",
            overrides: { schemaVersion: 1, targetTriangles: { maximum: 5000 } },
          },
        },
        management: {
          current: [dir],
          created: [dir],
          archived: ["Art/Old"],
          receipts: [],
        },
      };
      saveArtwork(root, art);
      const m = manager(),
        v = m.create();
      const bytes = Buffer.from(await (await get("backup")).arrayBuffer());
      const files = unzipSync(bytes);
      expect(
        Object.keys(files).every((n) =>
          /^(archive\/|records\/|studio.json$)/.test(n),
        ),
      ).toBe(true);
      const name = Object.keys(files).find((n) => n.startsWith("records/"));
      files[name] = Buffer.from(
        JSON.stringify({
          ...JSON.parse(Buffer.from(files[name])),
          title: "Tampered",
        }),
      );
      const tampered = Buffer.from(
        zipSync(files, { level: 0, mtime: new Date(2000, 0, 1) }),
      );
      expect(() => readBackup(root, tampered)).toThrow("checksum");
      const original = source(root),
        rows = readRecords(root);
      saveArtwork(root, { guides: [], packages: [] });
      const row = rows[0];
      fs.writeFileSync(
        path.join(root, "records", row.id + ".json"),
        JSON.stringify({ ...row, title: "Altered" }),
      );
      const changed = source(root),
        input = {
          id: v.id,
          version: (await (await get("state")).json()).version,
        };
      const preview = await (
        await post("restore", { ...input, preview: true })
      ).json();
      options.validateRestore = () => {
        throw Error("Simulated interruption");
      };
      expect(
        await (
          await post("restore", { ...input, digest: preview.digest })
        ).text(),
      ).toContain("Simulated");
      expect(source(root)).toBe(changed);
      options.validateRestore = () => {};
      expect(
        (await post("restore", { ...input, digest: preview.digest })).ok,
      ).toBe(true);
      expect(m.status().items[0].type).toBe("PreRestore");
      expect(source(root)).toBe(original);
      expect(artwork(root)).toEqual(art);
      expect(readRecords(root)).toEqual(rows);
      expect(fs.existsSync(path.join(temp, "Art"))).toBe(false);
      fs.mkdirSync(path.join(temp, dir), { recursive: true });
      fs.writeFileSync(path.join(temp, dir, "model.glb"), "Relocated");
      const again = {
        id: v.id,
        version: (await (await get("state")).json()).version,
      };
      const { digest } = await (
        await post("restore", { ...again, preview: true })
      ).json();
      expect((await post("restore", { ...again, digest })).ok).toBe(true);
      expect(
        fs.readFileSync(
          path.join(temp, artwork(root).production[dir].preferred),
          "utf8",
        ),
      ).toBe("Relocated");
      fs.appendFileSync(path.join(v.directory, v.name), "damage");
      expect((await post("protection/verify", { id: v.id })).ok).toBe(false);
      expect(m.status().level).toBe("red");
    }),
  60000,
);
it(
  "serialises writes across sessions, refuses an interrupted restore and excludes private or recursive files",
  () =>
    testStudio(async ({ root, options, post, get, manager }) => {
      const history = path.join(root, ".local", "backup-history.json");
      const file = path.join(root, "archive", ".env");
      fs.writeFileSync(file, "private");
      fs.writeFileSync(
        path.join(root, "archive", "recursive.zip"),
        "unrelated",
      );
      const raw = backup(root),
        entries = unzipSync(raw);
      expect(entries["archive/.env"]).toBeUndefined();
      expect(entries["archive/recursive.zip"]).toBeUndefined();
      const pack = () =>
        Buffer.from(
          zipSync(entries, { level: 0, mtime: new Date(2000, 0, 1) }),
        );
      const meta = JSON.parse(Buffer.from(entries["studio.json"]));
      entries["studio.json"] = Buffer.from(
        JSON.stringify({ ...meta, format: 99 }),
      );
      expect(() => readBackup(root, pack())).toThrow("Unknown backup version");
      entries["studio.json"] = Buffer.from(
        JSON.stringify({ ...meta, policy: { ...defaults, time: "26:00" } }),
      );
      expect(() => readBackup(root, pack())).toThrow();
      let resume, started;
      const ready = new Promise((resolve) => (started = resolve));
      options.choose = () =>
        new Promise((resolve) => {
          resume = resolve;
          started();
        });
      const first = post("protection/choose");
      await ready;
      try {
        expect(await (await post("protection/create")).text()).toContain(
          "in progress",
        );
      } finally {
        resume("");
      }
      expect((await first).ok).toBe(true);
      const m = manager();
      m.create("PreRestore");
      fs.writeFileSync(path.join(root, ".local", "restore-pending.json"), "{}");
      expect(m.status().level).toBe("red");
      expect((await post("protection/create")).ok).toBe(false);
      m.tick();
      expect(m.status().items).toHaveLength(1);
      fs.writeFileSync(history, "{invalid");
      expect((await get("protection")).ok).toBe(false);
      expect(fs.readFileSync(history, "utf8")).toBe("{invalid");
    }),
  30000,
);
