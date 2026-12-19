import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { serve, fixture, studio } from "./fixture.mjs";
import { readRecords } from "../scripts/library.mjs";
import assert from "node:assert/strict";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(8500);
let server = await serve(studio);
const errors = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e);
});
async function buttonApproved() {
  await page.getByRole("button", { name: "Review again" }).waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Approve appearance" }).count(),
    0,
  );
}
const click = (name) =>
  page.getByRole("button", { name, exact: true }).first().click();
const label = (name) => page.getByLabel(name, { exact: true });
const snap = async (name) => {
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: ".local/" + name + ".png" });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
};
const open = async () => {
  await page.goto(server.origin);
  await click("Assets");
  await click("Asset Library");
  await page.locator(".gallery").waitFor();
};
const temp = fixture();
const root = path.join(temp, "Studio");
try {
  await open();
  await snap("asset-library");
  await label("Sort assets").selectOption("Recently added");
  await page.locator(".tile img").first().evaluate((el) => el.decode());
  await snap("asset-variants");
  assert(
    await page
      .locator(".tile img")
      .first()
      .evaluate((el) => el.naturalWidth > 0),
  );
  await click("List");
  await page.locator(".assetList").waitFor();
  await click("Gallery");
  await label("Sort assets").selectOption("Name A–Z");
  await label("Search assets").fill("wooden bench");
  await page.locator(".tile").first().click();
  await snap("asset-bench");
  await page
    .locator(".assetDetail summary")
    .filter({ hasText: "bench.glb" })
    .first()
    .click();
  await page
    .getByRole("button", { name: /Preview 3D model/ })
    .first()
    .click();
  await page
    .locator(".viewer [role=status]")
    .filter({ hasNotText: "Loading model" })
    .waitFor({ timeout: 20000 });
  console.log(await page.locator(".viewer [role=status]").innerText());
  await click("Reset camera");
  await snap("asset-model");
  await page.keyboard.press("Escape");
  await click("Compare images");
  await page.locator(".comparison").waitFor();
  await click("Swap sides");
  await snap("asset-compare");
  await click("Three images");
  await page.keyboard.press("Escape");
  await page.locator(".assetHead button").first().click();
  await page.keyboard.press("ArrowRight");
  await click("Zoom in");
  await click("Fit to screen");
  await page.keyboard.press("Escape");
  await click("Back");
  assert.equal(await label("Search assets").inputValue(), "wooden bench");
  await click("Clear filters");
  await page
    .locator(".shelf button")
    .filter({ hasText: "Village furniture" })
    .click();
  await page
    .locator(".summaryBar button")
    .filter({ hasText: "Awaiting review" })
    .click();
  await page.locator(".tile").first().waitFor();
  await click("Clear filters");
  await page
    .locator(".tabs button")
    .filter({ hasText: "Planning list" })
    .click();
  await page.getByText("Camping Chair", { exact: true }).click();
  await page.getByText("Add to production").waitFor();
  await click("Back");
  await click("Clear filters");
  await page.locator(".advanced summary").click();
  await click("Review file associations");
  await page.locator(".scanList").last().waitFor();
  await page.getByLabel("Search associations").fill("not-a-real-file-123456");
  await page.getByText("No remaining suggestions for this filter.").waitFor();
  await page.getByLabel("Search associations").fill("");
  await page.getByLabel("Filter by folder").selectOption({ index: 1 });
  await page.getByText("Already linked files").click();
  await page.getByLabel("Filter by folder").selectOption({ index: 0 });
  await page.getByText("Already linked files").click();
  await page.locator(".scanList").last().getByText("Ignore").first().click();
  await click("Cancel");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("asset-mobile");
  await label("Filter category").selectOption("Audio");
  await page.getByText("Nothing here yet").waitFor();
  await click("Clear filters");
  await page.locator(".tile").first().click();
  await snap("asset-mobile-detail");
  await server.stop();
  fs.mkdirSync(root);
  for (const d of ["records", "archive"])
    fs.renameSync(path.join(temp, d), path.join(root, d));
  fs.mkdirSync(path.join(temp, "Art"));
  server = await serve(root);
  await page.setViewportSize({ width: 1366, height: 900 });
  await open();
  const submit = async (name) =>
    page.locator("dialog").getByRole("button", { name, exact: true }).click();
  const heading = (name) =>
    page.getByRole("heading", { name, exact: true }).first().waitFor();
  await click("Add asset");
  await snap("asset-add");
  await label("Asset name").fill("Fixture only");
  await submit("Add asset");
  await heading("Fixture only");
  const db = () => readRecords(root);
  const fixtureAsset = () => db().find((r) => r.title === "Fixture only");
  assert.equal(fixtureAsset().decision, "proposed");
  assert.equal(fixtureAsset().conflict, false);
  await click("Edit asset");
  await label("Asset category").selectOption("Vehicles");
  await submit("Save asset");
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(fixtureAsset().assetCategory, "Vehicles");
  await page
    .locator(".assetDetail")
    .getByRole("button", { name: "Archive", exact: true })
    .click();
  await click("Restore");
  await page.locator(".assetHead").getByText("Edit asset").waitFor();
  await click("Back");
  await click("Add asset");
  await label("Asset name").fill("Images fixture");
  const file = async (background) => ({
    name: background + ".png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: 42, height: 42, channels: 3, background },
    })
      .png()
      .toBuffer(),
  });
  await label("Reference images").setInputFiles([
    await file("blue"),
    await file("red"),
  ]);
  await submit("Add asset");
  await heading("Images fixture");
  await page.locator("#references .imageMore > summary").last().click();
  await page.locator("#references").getByText("Set as cover").last().click();
  await page.getByText("Cover updated").waitFor();
  await label("Screenshot images").setInputFiles(await file("green"));
  await click("Upload screenshots");
  await page.getByText("Images added").waitFor();
  await click("Approve appearance");
  await page
    .locator("dialog")
    .getByLabel("Review notes")
    .fill("Temporary approval");
  await submit("Confirm approval");
  await page.getByText("Temporary approval", { exact: true }).waitFor();
  await buttonApproved();
  await click("Needs changes");
  await submit("Record changes");
  await page.getByText("Create review task").waitFor();
  assert.equal(
    db().find((r) => r.title === "Images fixture").appearanceReviews.length,
    2,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS gallery, filters, planning controls, scan preview, desktop/mobile, keyboard viewer, comparison, asset creation, editing, archive, cover, screenshots and review",
  );
} catch (e) {
  console.error((await page.locator("body").innerText()).slice(-650));
  throw e;
} finally {
  await browser.close();
  await server.stop();
  fs.rmSync(temp, { recursive: true });
}
