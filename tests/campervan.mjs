import { chromium } from "playwright";
import { serve, studio } from "./fixture.mjs";
import { setup, triangle } from "./productionFixture.mjs";
import { unzipSync } from "fflate";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const server = await serve(studio),
  browser = await chromium.launch({ channel: "msedge" });
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
p.setDefaultTimeout(6500);
const errors = [];
p.on("pageerror", (e) => errors.push(e));
const button = (name) => p.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const van = "Daves_Campervan_V1",
  dir = path.resolve(studio, "../Art/Environment/Vehicles", van);
const names = ["front.png", "back.png", "left.png", "right.png"];
const original = (name) => fs.readFileSync(path.join(dir, "Tripo", name));
async function snap(name, fullPage = false) {
  await p.mouse.move(0, 0);
  await p.waitForLoadState("networkidle");
  await p.locator(".artBrowser img:visible, dialog img").evaluateAll((imgs) =>
    Promise.all(
      imgs.map((i) => {
        i.loading = "eager";
        return i.decode();
      }),
    ),
  );
  await p.screenshot({ path: ".local/simple-" + name + ".png", fullPage });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    name + " overflow",
  );
}
let test;
try {
  await p.goto(server.origin);
  await click("Assets");
  await button("Environment").waitFor();
  await snap("home", true);
  await click("Environment");
  await click("Vehicles");
  await click(van);
  const download = "Download 4 images for Tripo";
  await click("View Tripo references");
  await button(download).waitFor();
  await p.getByRole("heading", { name: "Dave's Campervan" }).waitFor();
  await p.getByText("Version 1", { exact: true }).waitFor();
  const link = p.getByRole("link", { name: "Open Tripo" });
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(await link.getAttribute("href"), "https://www.tripo3d.ai/");
  assert.deepEqual(await p.locator(".directions b").allTextContents(), [
    "Front",
    "Back",
    "Left",
    "Right",
  ]);
  assert.equal(await p.locator(".directions input").count(), 0);
  for (const [width, height, name] of [
    [1920, 1080, "campervan"],
    [1366, 768, "tripo"],
    [390, 844, "mobile"],
  ]) {
    await p.setViewportSize({ width, height });
    await snap(name, name === "mobile");
    if (width === 390) {
      await click("More");
      const box = await p.locator(".folderOptions").boundingBox();
      assert(box.x >= 0 && box.x + box.width <= width, JSON.stringify(box));
      await p.keyboard.press("Escape");
    }
    const boxes = await p
      .locator(".directions article")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().y));
    assert.equal(new Set(boxes).size, width === 390 ? 2 : 1);
    if (width > 400) {
      assert.equal(await p.evaluate(() => scrollY), 0);
      for (const el of [button(download), link, ...names.map(button)]) {
        const box = await el.boundingBox();
        assert(
          box.y >= 0 && box.y + box.height <= height,
          name + JSON.stringify(box),
        );
      }
    }
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  await click("More");
  await snap("more");
  await p.keyboard.press("Escape");
  await click("Select images");
  await p.getByLabel("Select front.png").check();
  await click("Cancel selection");
  const received = [];
  p.on("download", (d) => received.push(d));
  await click(download);
  await p.getByText(/Downloads requested/).waitFor();
  const until = Date.now() + 4000;
  while (received.length < 4 && Date.now() < until) await p.waitForTimeout(100);
  assert.deepEqual(
    received.map((d) => d.suggestedFilename()).sort(),
    [...names].sort(),
  );
  for (const d of received)
    assert.deepEqual(
      fs.readFileSync(await d.path()),
      original(d.suggestedFilename()),
    );
  for (const n of names) {
    const wait = p.waitForEvent("download");
    await p.getByRole("link", { name: "Download " + n, exact: true }).click();
    const d = await wait;
    assert.equal(d.suggestedFilename(), n);
    assert.deepEqual(fs.readFileSync(await d.path()), original(n));
  }
  const wait = p.waitForEvent("download");
  await click("Download ZIP");
  const zip = unzipSync(fs.readFileSync(await (await wait).path()));
  assert.deepEqual(Object.keys(zip).sort(), [...names].sort());
  for (const n of names) assert.deepEqual(Buffer.from(zip[n]), original(n));
  // Simulate a browser that silently suppresses automatic downloads.
  await p.evaluate(() => {
    HTMLAnchorElement.prototype.click = () => {};
  });
  const downloadsBefore = received.length;
  await click(download);
  await p.getByText(/Downloads requested/).waitFor();
  assert.equal(received.length, downloadsBefore);
  await p.evaluate(() => {
    delete HTMLAnchorElement.prototype.click;
  });
  await click("front.png");
  await p.locator(".lightbox img").waitFor();
  await p.keyboard.press("Escape");
  test = await setup();
  const folder = path.join(test.art, van);
  fs.mkdirSync(folder);
  for (const name of ["Design", "Tripo", "CODEX.md"])
    fs.cpSync(path.join(dir, name), path.join(folder, name), {
      recursive: true,
    });
  for (const n of [
    "front_copy.png",
    "concept.png",
    "Screenshot_01.png",
    "stone_normal.png",
    "top.png",
  ]) {
    fs.writeFileSync(path.join(folder, "Tripo", n), original("front.png"));
  }
  await p.goto(test.origin);
  await click("Assets");
  await click(van);
  await button("Download 6 images for Tripo").waitFor();
  await p.getByText(/Multiple views found.*Front/).waitFor();
  assert.deepEqual(await p.locator(".directions b").allTextContents(), [
    "Front",
    "Front",
    "Back",
    "Left",
    "Right",
    "top",
  ]);
  const data = await p.evaluateHandle((bytes) => {
    const d = new DataTransfer();
    d.items.add(new File([new Uint8Array(bytes)], "Campervan.glb"));
    return d;
  }, Array.from(triangle()));
  await p.locator(".modelDrop").dispatchEvent("drop", { dataTransfer: data });
  await button("Upload").waitFor();
  await snap("model");
  await click("Upload");
  await button("Upload new version").waitFor();
  assert.deepEqual(
    fs.readFileSync(path.join(folder, "Source", "Campervan.glb")),
    triangle(),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS Campervan desktop, laptop and mobile, individual and batch originals, ZIP fallback, viewer and disposable model drop",
  );
} finally {
  await browser.close();
  await server.stop();
  await test?.close();
}
