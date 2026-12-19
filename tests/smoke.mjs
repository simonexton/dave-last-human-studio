import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fixture, serve } from "./fixture.mjs";
const root = fixture();
let server = await serve(root),
  browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    headless: true,
  });
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(5500);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.on("response", async (r) => {
    if (r.status() >= 400)
      console.log(r.url(), r.status(), await r.text().catch(() => ""));
  });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const load = async () => {
    await p.goto(server.origin);
    await p.getByText("Hello, Simon.").waitFor();
    await p.waitForLoadState("networkidle");
  };
  await load();
  await p.screenshot({ path: ".local/today.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.screenshot({ path: ".local/mobile.png", fullPage: true });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 1440, height: 960 });
  await click("Quick capture");
  await p
    .getByLabel("What\'s your idea?", { exact: true })
    .fill("Temporary idea");
  await p.getByLabel("Related to").fill("Water for tea");
  await p.locator(".matches button").first().click();
  await click("Save idea");
  await click("View idea");
  await p.getByRole("heading", { name: "Temporary idea" }).waitFor();
  await click("Edit");
  await p
    .getByLabel("What\'s your idea?", { exact: true })
    .fill("Renamed idea");
  await click("Save idea");
  await p.getByRole("heading", { name: "Renamed idea" }).waitFor();
  await server.stop();
  server = await serve(root);
  await load();
  await p.getByLabel("Search studio").fill("Renamed idea");
  await p.getByText("Renamed idea").click();
  await p.getByText("Water for tea").waitFor();
  await click("World");
  for (const n of [
    "Campsite",
    "Village Green",
    "High Street",
    "Allotments",
    "Old Mill",
    "Woodland",
    "Railway Station",
    "Observatory",
  ]) {
    await click(n);
    await p
      .getByRole("heading", {
        name: n === "Observatory" ? "Hilltop Observatory" : n,
        exact: true,
      })
      .waitFor();
    await click("Back");
  }
  await click("Game bible");
  await click("ART DIRECTION");
  await p.getByText("ASSET_LIBRARY.md").first().click();
  await p.locator("article h1").waitFor();
  await click("Board");
  const ideas = p.locator(".lane").first();
  const original = await ideas
    .locator("section button.font-bold")
    .allTextContents();
  await ideas.locator("section").last().getByLabel("Move up").click();
  await p.waitForFunction(
    (s) =>
      document.querySelector(".lane section button.font-bold").textContent ===
      s,
    original[1],
  );
  await p.reload();
  await click("Board");
  assert.deepEqual(
    await ideas.locator("section button.font-bold").allTextContents(),
    original.reverse(),
  );
  await p.getByLabel("Move 2.10.7", { exact: false }).selectOption("review");
  await p
    .locator(".lane")
    .filter({ hasText: "Hedgerows" })
    .locator("select")
    .first()
    .waitFor();
  await p.waitForFunction(() =>
    [...document.querySelectorAll(".lane")].some(
      (x) =>
        x.innerText.startsWith("Review") && x.innerText.includes("Hedgerows"),
    ),
  );
  await p.reload();
  await click("Board");
  assert.equal(await p.getByLabel("Move 2.10.7").inputValue(), "review");
  assert.equal(await p.getByLabel("Move 2.10.6b").inputValue(), "paused");
  for (const n of [
    "Decisions",
    "Story & cast",
    "Puzzles",
    "Assets",
    "Archive",
    "Handoff",
  ])
    await click(n);
  assert.deepEqual(errors, []);
  console.log(
    "PASS desktop/mobile, create/edit/restart/link, 8 districts, archive link, board and paused oak, navigation",
  );
} finally {
  await browser?.close();
  await server.stop();
  fs.rmSync(root, { recursive: true });
}
