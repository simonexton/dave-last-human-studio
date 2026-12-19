import { chromium } from "playwright";
import { sandbox, chair } from "./manageFixture.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { tree } from "../art-storage.mjs";
const t = await sandbox();
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
p.setDefaultTimeout(7000);
const errors = [];
p.on("pageerror", (e) => errors.push(e));
const button = (name) => p.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const modal = p.locator("dialog[open]").last();
const action = (name) =>
  modal.getByRole("button", { name, exact: true }).first().click();
const seen = (text) => p.getByText(text).first().waitFor();
const version = p.getByLabel("Artwork version", { exact: true });
const card = (v) =>
  p.getByLabel("Options for Daves_Deckchair_V" + v, { exact: true }).first();
const snap = async (name) => {
  await p.mouse.move(1, 1);
  await p.waitForLoadState("networkidle");
  await p
    .locator("img:visible")
    .evaluateAll((imgs) =>
      Promise.all(imgs.map((el) => el.decode().catch(() => {}))),
    );
  await p.screenshot({ path: ".local/management-" + name + ".png" });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    name + " overflow",
  );
};
const env = async () => {
  await click("Home");
  await click("Environment");
  await p
    .locator(".artBar nav")
    .getByText("Environment", { exact: true })
    .waitFor();
};
const more = async (name) => {
  await click("More");
  await click(name);
};
try {
  const original = tree(t.file(chair + 1), true);
  await p.goto(t.origin);
  await click("Assets");
  await click("Environment");
  await seen(/Version 2 · 2 versions/);
  assert.equal(await button("Daves_Deckchair_V1").count(), 0);
  await snap("group");
  await click("Files & folders");
  await button("Daves_Deckchair_V1").waitFor();
  await click("Group versions");
  await card(2).click();
  await snap("menu");
  await click("Rename");
  await p
    .getByLabel("New name", { exact: true })
    .fill("Daves_Folding_Deckchair");
  await seen("Art/Environment/Daves_Folding_Deckchair_V2");
  await snap("rename");
  await action("Cancel");
  await card(2).click();
  await click("Move to");
  await snap("picker");
  await action("Campsite");
  await seen("Art/Environment/Campsite/Daves_Deckchair_V2");
  await snap("move");
  await action("Cancel");
  await click("Daves_Deckchair_V2");
  await seen("3D model already included");
  await snap("selector");
  await version.selectOption(chair + 1);
  await seen("3D model already included");
  await click("Compare versions");
  await snap("compare");
  for (const name of ["Front", "Back", "Left", "Right", "Screenshots"])
    await p.getByLabel("Artwork to compare").selectOption(name);
  await action("Compare full images");
  await p.locator(".comparison").waitFor();
  await p.keyboard.press("Escape");
  await p.keyboard.press("Escape");
  await click("Make current version");
  await action("Make current version");
  await seen("Current version saved.");
  await env();
  await seen(/Version 1 · 2 versions/);

  await click("Daves_Deckchair_V1");
  await version.selectOption(chair + 2);
  await more("Archive artwork");
  await action("Archive artwork");
  await seen("Artwork archived.");
  await env();
  await more("Archived artwork");
  await seen("Art/Environment/Daves_Deckchair_V2");
  await snap("archives");
  await action("Restore");
  await action("Restore");
  await seen("Artwork restored.");
  await env();
  await card(1).click();
  await click("Move to bin");
  await seen(/restore it later/i);
  await action("Move to bin");
  await seen(/Moved to the Artwork Bin/);
  await more("Artwork Bin");
  await seen("Art/Environment/Daves_Deckchair_V1");
  await modal.locator("img").evaluate((img) => img.decode());
  await snap("bin");
  await action("Restore");
  await seen("New location");
  await snap("restore");
  await action("Restore");
  await seen("Artwork restored.");
  assert.deepEqual(tree(t.file(chair + 1), true), original);
  await env();
  await click("Daves_Deckchair_V1");
  await more("Create new version");
  await seen("Art/Environment/Daves_Deckchair_V3");
  await action("Create new version");
  await seen("New version created.");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  await env();
  await click("Files & folders");
  await card(3).click();
  await snap("mobile-menu");
  await click("Move to bin");
  await action("Move to bin");
  await seen(/Moved to the Artwork Bin/);
  await more("Artwork Bin");
  await action("Delete permanently");
  await p.getByLabel("I understand", { exact: false }).check();
  await p.getByLabel("Confirm folder name").fill("Daves_Deckchair_V3");
  await action("Delete permanently");
  await seen("Permanently deleted.");
  assert(!fs.existsSync(t.file(chair + 3)));
  assert.deepEqual(errors, []);
  console.log(
    "PASS visual artwork management, versions, comparison, archive, bin, restore and confirmed fixture deletion",
  );
} catch (e) {
  console.log((await p.locator("body").innerText()).slice(-620));
  throw e;
} finally {
  await b.close();
  await t.close();
}
