import { serve, fixture, studio } from "./fixture.mjs";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import sharp from "sharp";
import { readRecords } from "../scripts/library.mjs";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1512, height: 1080 } });
page.setDefaultTimeout(12000);
const errors = [];
page.on("pageerror", (e) => errors.push(e));
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const snap = async (name) => {
  await page.mouse.move(0, 0);
  await page.waitForLoadState("networkidle");
  await page.locator(".artBrowser img,dialog img").evaluateAll((els) =>
    Promise.all(
      els.map((el) => {
        el.loading = "eager";
        return el.decode().catch(() => {});
      }),
    ),
  );
  await page.screenshot({
    path: ".local/art-" + name + ".png",
    fullPage: ["home", "environment", "boundaries", "wall"].includes(name),
  });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " overflow",
  );
};
const search = (q) => page.getByLabel("Search Art", { exact: true }).fill(q);
const esc = () => page.keyboard.press("Escape");
let server = process.env.STUDIO_REVIEW
  ? { origin: "http://127.0.0.1:4173", stop: async () => {} }
  : await serve(studio);
const temp = fixture(),
  root = path.join(temp, "Studio"),
  art = path.join(temp, "Art");
const wall = "Art/Environment/Boundaries/Wall_2.11.1_V2",
  files = ["06_boundaries.png", "wall_stone_straight_a_concept.png"];
const original = (n) =>
  fs.readFileSync(
    path.resolve(studio, "..", wall, n.endsWith(".png") ? "Design" : "", n),
  );
const before = readRecords(studio);
const post = (route, data) =>
  page.request.post(server.origin + "/api/art/" + route, {
    headers: { "X-Studio": "local", Origin: server.origin },
    data,
  });
try {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t) => {
          window.clip = t;
        },
      },
    });
  });
  let scans = 0;
  page.on("request", (req) => {
    if (/\/api\/(catalog|discover)$/.test(req.url())) scans++;
  });
  await page.goto(server.origin);
  await click("Assets");
  await click("Art Folders");
  await button("Environment").waitFor();
  await snap("home");
  await click("Environment");
  await snap("environment");
  await click("Boundaries");
  await snap("boundaries");
  await click("Wall_2.11.1_V2");
  if (await page.locator(".packageView > details > summary").isVisible())
    await page.locator(".packageView > details > summary").click();
  await snap("wall");
  for (const n of files) {
    assert(
      await button(n)
        .locator("img")
        .evaluate((el) => el.naturalWidth > 0),
    );
    await click(n);
    const img = page.locator(".lightbox img");
    await img.waitFor();
    await page.waitForFunction(
      () => document.querySelector(".lightbox img")?.naturalWidth > 0,
    );
    assert.equal(
      await img.evaluate((el) => el.naturalWidth),
      (await sharp(original(n)).metadata()).width,
    );
    if (n === files[1]) await snap("viewer");
    const res = await page.request.get(
      new URL(
        await page.locator("dialog a[download]").getAttribute("href"),
        server.origin,
      ).href,
    );
    assert.match(res.headers()["content-disposition"], /attachment/);
    assert.deepEqual(await res.body(), original(n));
    await page.keyboard.press("ArrowRight");
    await page.locator("dialog").getByRole("img").waitFor();
    await click("Zoom in");
    await click("Fit to screen");
    await esc();
  }
  await click("View Codex instructions");
  await page.locator("dialog").getByText("Copy instructions for Codex").click();
  await page
    .getByText("Instructions copied. Paste them into Game Codex.")
    .waitFor();
  assert(
    (await page.evaluate(() => window.clip)).includes(
      path.resolve(studio, "..", wall),
    ),
  );
  await click("Copy original Markdown");
  await page.getByText("Original Markdown copied.").waitFor();
  assert.equal(
    await page.evaluate(() => window.clip),
    original("CODEX.md").toString("utf8"),
  );
  await snap("codex");
  await esc();
  await click("Files & folders");
  await click("Design");
  await page.getByLabel("Select 06_boundaries.png").check();
  await page.locator(".selectionBar a[download]").waitFor();
  await click("Clear selection");
  await click("Select all images");
  await button("Download selected ZIP").waitFor();
  const zip = await post("zip", {
    paths: files.map((n) => wall + "/Design/" + n),
  });
  assert(zip.ok());
  const originals = unzipSync(await zip.body());
  for (const n of files)
    assert.deepEqual(Buffer.from(originals[n]), original(n));
  await click("Clear selection");
  await page.goBack();
  await button("Design").waitFor();
  await page.goForward();
  await button(files[0]).waitFor();
  await page.locator(".artBar nav").getByText("Art", { exact: true }).click();
  await search("wall_2.11.1");
  await click("Wall_2.11.1_V2");
  if (await page.locator(".packageView > details > summary").isVisible())
    await page.locator(".packageView > details > summary").click();
  await click("Overview");
  await page.locator(".packageView > details > summary").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  await click(files[0]);
  await snap("mobile-viewer");
  await esc();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload();
  await click("Assets");
  await button("Environment").waitFor();
  await search("wall_2.11.1");
  await click("Wall_2.11.1_V2");
  if (await page.locator(".packageView > details > summary").isVisible())
    await page.locator(".packageView > details > summary").click();
  await button(files[0]).waitFor();
  await click("More");
  await click("Add to Asset Library");
  await page
    .getByText("Wall Stone Straight A", { exact: true })
    .first()
    .waitFor({ state: "attached" });
  await esc();
  await click("Files & folders");
  await search("water_pump.glb");
  await click("water_pump.glb");
  await page
    .locator(".viewer [role=status]")
    .filter({ hasText: "Static preview" })
    .waitFor({ timeout: 20000 });
  await esc();
  assert.equal(scans, 0);
  assert.deepEqual(before, readRecords(studio));
  console.log(
    "PASS real Wall thumbnails, navigation, search, mobile, full originals, ZIP, exact Markdown clipboard payload, no catalogue requests or edits",
  );
  await server.stop();
  fs.mkdirSync(root);
  for (const d of ["records", "archive"])
    fs.renameSync(path.join(temp, d), path.join(root, d));
  fs.mkdirSync(art);
  fs.mkdirSync(path.join(temp, "Game"));
  fs.writeFileSync(path.join(temp, "Game", "secret.md"), "private");
  fs.symlinkSync(
    path.join(temp, "Game"),
    path.join(art, "outside"),
    "junction",
  );
  fs.writeFileSync(path.join(art, "unsafe.ps1"), "");
  fs.writeFileSync(path.join(art, "baseline.txt"), "");
  server = await serve(root);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(server.origin);
  await click("Assets");
  await button("baseline.txt").waitFor();
  assert.equal(await page.locator(".recentArt article").count(), 0);
  for (const p of [
    "Art/../Game/secret.md",
    "Art/outside/secret.md",
    "Art/unsafe.ps1",
    "Art/..\\Game\\secret.md",
    "Game/secret.md",
    "Art/.git/config.txt",
    "Art/C:/secret.md",
  ]) {
    assert(
      !(
        await page.request.get(
          server.origin +
            "/api/art/file?mode=download&path=" +
            encodeURIComponent(p),
        )
      ).ok(),
      p,
    );
    assert(!(await post("path", { path: p })).ok(), p);
  }
  assert(!(await post("path", { path: "Art/outside", folder: true })).ok());
  assert(!(await post("zip", { paths: ["Art/baseline.txt"] })).ok());
  const dir = path.join(art, "New study");
  fs.mkdirSync(dir);
  const pic = await sharp({
    create: { width: 96, height: 96, channels: 3, background: "orange" },
  })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(dir, "Front.png"), pic);
  fs.utimesSync(path.join(dir, "Front.png"), new Date(0), new Date(0));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page
    .locator(".recentArt")
    .getByText("Front", { exact: true })
    .waitFor();
  await click("View all");
  await click("New study");
  await button("Front.png").waitFor();
  await click("List");
  await page.locator(".artGrid.rows").waitFor();
  await click("Grid");
  await page.getByLabel("Options for Front.png").click();
  await page.locator(".artMenu[open] .cardMore summary").click();
  await click("Copy file path");
  await page.waitForFunction(() => window.clip?.endsWith("Front.png"));
  assert.equal(
    await page.evaluate(() => window.clip),
    path.join(dir, "Front.png"),
  );
  fs.writeFileSync(path.join(dir, "stone_normal.png"), pic);
  fs.writeFileSync(path.join(dir, "Back.png"), pic);
  await button("Back.png").waitFor();
  assert.equal(await button("stone_normal.png").count(), 0);
  await click("More");
  await page.getByLabel("Show technical files").check();
  await button("stone_normal.png").waitFor();
  await click("More");
  await page.getByLabel("Show technical files").uncheck();
  assert.deepEqual(before, readRecords(root));
  await click("More");
  await click("Add to Asset Library");
  await click("Preview changes");
  await click("Create new asset");
  await page.locator(".assetHead").waitFor();
  const record = readRecords(root).find((r) => r.title === "New study");
  assert.equal(record.media.length, 2);
  await page
    .locator("#references b")
    .filter({ hasText: /^Front$/ })
    .waitFor();
  const state = await (
    await page.request.get(server.origin + "/api/state")
  ).json();
  const duplicate = await page.request.post(server.origin + "/api/associate", {
    headers: { "X-Studio": "local", Origin: server.origin },
    data: {
      version: state.version,
      rows: [{ ...record, id: "duplicate-test", title: "Other title" }],
    },
  });
  assert.equal(duplicate.status(), 400);
  await click("Back");
  fs.writeFileSync(path.join(dir, "Left.png"), pic);
  await button("Left.png").waitFor();
  await click("More");
  await click("Add to Asset Library");
  await page.getByLabel("Choose an action").selectOption("link");
  await page
    .getByRole("combobox", { name: "Existing asset" })
    .selectOption(record.id);
  await click("Preview changes");
  await click("Link to existing asset");
  await page.locator(".assetHead").waitFor();
  assert.equal(
    readRecords(root).find((r) => r.id === record.id).media.length,
    3,
  );
  await click("Back");
  for (let i = 0; i < 350; i++)
    fs.writeFileSync(path.join(dir, i + ".txt"), "sample");
  await click("More");
  await click("Refresh");
  await button("Show more").waitFor();
  assert((await page.locator(".artCard").count()) <= 85);
  await search("349.txt");
  await button("349.txt").waitFor();
  await search("");
  await click("Asset Library");
  await page.reload();
  await click("Assets");
  await button("baseline.txt").waitFor();
  await click("Asset Library");
  await page.locator(".gallery").waitFor();
  await click("Art Folders");
  await click("New study");
  await button("Front.png").waitFor();
  await page.getByLabel("Options for Front.png").click();
  await click("View asset");
  await page.locator(".assetHead").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS path and junction guards, baseline, focus, automatic folder/image discovery, recent, technical files, link/create preview and large directory",
  );
} catch (e) {
  console.log((await page.locator("body").innerText()).slice(-430));
  throw e;
} finally {
  await browser.close();
  await server.stop();
  fs.rmSync(temp, { recursive: true });
}
