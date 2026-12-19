import { chromium } from "playwright";
import { serve, studio } from "./fixture.mjs";
import { setup } from "./productionFixture.mjs";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const live = await serve(studio),
  test = await setup();
const browser = await chromium.launch({ channel: "msedge" });
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
p.setDefaultTimeout(6500);
const errors = [];
p.on("pageerror", (e) => errors.push(e));
const button = (name) => p.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const seen = (text) => p.getByText(text).first().waitFor();
const chair = "Daves_Deckchair_V1";
const dir = path.resolve(studio, "../Art/Environment", chair);
const source = path.join(dir, "Source", "Deckchair.glb");
async function snap(name, fullPage = false) {
  await p.mouse.move(0, 0);
  await p.waitForLoadState("networkidle");
  await p
    .locator(".artBrowser img:visible")
    .evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
  await p.screenshot({ path: ".local/guided-" + name + ".png", fullPage });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    name + " overflow",
  );
}
try {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (t) => (window.copied = t) },
    }),
  );
  await p.goto(live.origin);
  await click("Assets");
  await click("Environment");
  await click(chair);
  await seen("Within target");
  await seen(/8,992 triangles/);
  await seen(/5,000–15,000/);
  assert.equal(await p.locator(".directions").count(), 0);
  assert.equal(await p.getByText(/Consider using Tripo Retopology/).count(), 0);
  await click("Preview model");
  await seen(/Static preview/);
  await snap("preview");
  await p.keyboard.press("Escape");
  await p.locator(".miniModel canvas").waitFor();
  await snap("existing");
  for (const [width, height] of [
    [1920, 1080],
    [2560, 1080],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await snap("deckchair-" + width, true);
  }
  await p.setViewportSize({ width: 1440, height: 960 });
  await click("View Tripo references");
  await seen("Recommended Tripo settings");
  await p.getByText("How to export from Tripo").click();
  await p.locator(".recommendations").scrollIntoViewIfNeeded();
  await snap("settings");
  for (const name of [
    "Awaiting",
    "Blender only",
    "Alternatives",
    "Unsupported",
  ]) {
    const f = path.join(test.art, name);
    fs.mkdirSync(f);
    for (const n of ["Design", "Tripo", "CODEX.md"])
      fs.cpSync(path.join(dir, n), path.join(f, n), { recursive: true });
    if (name === "Blender only")
      fs.copyFileSync(
        path.join(dir, "Blender", "Deckchair.blend"),
        path.join(f, "Chair.blend"),
      );
    if (name === "Unsupported")
      fs.writeFileSync(path.join(f, "Bad.glb"), "broken");
    if (name === "Awaiting" || name === "Alternatives")
      fs.copyFileSync("TRIPO.json", path.join(f, "TRIPO.json"));
  }
  const folder = path.join(test.art, "Alternatives");
  for (const name of ["Deckchair.glb", "Deckchair_Tripo.glb"])
    fs.copyFileSync(source, path.join(folder, name));
  await p.goto(test.origin);
  await click("Assets");
  await click("Awaiting");
  await seen("Deckchair_Tripo.glb");
  await snap("awaiting", true);
  await click("Edit recommendations");
  await click("Project defaults");
  await p.getByLabel("Maximum triangles").fill("18000");
  await click("Save category defaults");
  await p.locator("dialog").waitFor({ state: "detached" });
  await seen(/8,000–12,000/);
  await click("Files & folders");
  assert.equal(await button("TRIPO.json").count(), 0);
  await click("More");
  await p.getByLabel("Show technical files").check();
  await click("TRIPO.json");
  await p.locator("dialog pre").waitFor();
  await p.keyboard.press("Escape");
  await click("Home");
  await click("Blender only");
  await button("Upload 3D model").waitFor();
  await seen(/Original & working files/);
  assert.equal(await p.locator(".included").count(), 0);
  await click("Home");
  await click("Unsupported");
  await seen("Studio could not verify the triangle count.");
  await click("Home");
  await click("Alternatives");
  await seen("Within target");
  await p
    .getByLabel("Model version")
    .selectOption("Art/Alternatives/Deckchair_Tripo.glb");
  await click("Use this model for Codex");
  await seen("Preferred for Codex");
  await p.reload();
  await click("Assets");
  await click("Alternatives");
  await seen("Preferred for Codex");
  assert.equal(
    await p.getByLabel("Model version").inputValue(),
    "Art/Alternatives/Deckchair_Tripo.glb",
  );
  await snap("models");
  await click("Copy instructions for Codex");
  await seen(/Instructions copied/);
  const clip = await p.evaluate(() => window.copied);
  assert(
    clip.includes(path.join(folder, "Deckchair_Tripo.glb")) &&
      clip.includes("8992") &&
      clip.includes("12000") &&
      clip.includes("Materials: 5") &&
      clip.endsWith(fs.readFileSync(path.join(folder, "CODEX.md"), "utf8")),
  );
  await snap("codex");
  await click("Edit budget");
  await p.getByLabel("Minimum triangles").fill("2000");
  await p.getByLabel("Maximum triangles").fill("4000");
  await click("Save recommendations");
  await seen("Significantly above target");
  await snap("retopology");
  fs.renameSync(
    path.join(folder, "Deckchair_Tripo.glb"),
    path.join(folder, "Moved.glb"),
  );
  await click("More");
  await click("Refresh");
  await seen(/preferred model is unavailable/);
  assert(await button("Copy instructions for Codex").isDisabled());
  assert.deepEqual(errors, []);
  console.log(
    "PASS Deckchair, preview, sizes, settings, Blender, malformed GLB, selection persistence, handoff and missing preferred model",
  );
} finally {
  await browser.close();
  await live.stop();
  await test.close();
}
