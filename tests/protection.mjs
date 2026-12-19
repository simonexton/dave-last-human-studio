import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fixture, serve, studio } from "./fixture.mjs";
import { backup, source, readBackup } from "../api.mjs";
import { artwork } from "../scripts/art-settings.mjs";
import { readRecords, hash } from "../scripts/library.mjs";
const root = fixture(),
  server = await serve(root);
let browser;
try {
  const live = backup(studio),
    snapshot = readBackup(studio, live);
  const rows = readRecords(root);
  const row = rows.find((r) => r.kind === "idea");
  row.title += " (temporary test edit)";
  fs.writeFileSync(
    path.join(root, "records", row.id + ".json"),
    JSON.stringify(row),
  );
  fs.writeFileSync(
    path.join(root, "recovery.local"),
    JSON.stringify("Temporary message"),
  );
  browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 980 },
    locale: "en-GB",
  });
  page.setDefaultTimeout(18000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  const button = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).first();
  const seen = (t) => page.getByText(t, { exact: false }).first().waitFor();
  const snap = async (name, locator) => {
    await page.evaluate(() => document.fonts.ready);
    await (locator ?? page).screenshot({
      path: ".local/backup-" + name + ".png",
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
  };
  await page.goto(server.origin + "/#backup");
  await button("Back up now").click();
  await seen("Backup verified and saved");
  await page
    .getByLabel("Choose Studio ZIP")
    .setInputFiles({
      name: "Studio.zip",
      mimeType: "application/zip",
      buffer: live,
    });
  await seen("Review restore");
  await snap("comparison");
  await page.getByRole("checkbox", { name: /newer Studio progress/ }).check();
  await button("Restore reviewed changes").click();
  await seen("Studio restored.");
  assert.deepEqual(readRecords(root), readRecords(studio));
  assert.deepEqual(artwork(root), artwork(studio));
  const restored = readBackup(root, backup(root));
  assert.equal(source(root), snapshot.source);
  assert.equal(restored.recoveryMessage, snapshot.recoveryMessage);
  assert.deepEqual(restored.config, snapshot.config);
  let checked = 0;
  for (const [name, b] of Object.entries(snapshot.files)) {
    if (name === "studio.json") continue;
    assert.equal(hash(b), hash(fs.readFileSync(path.join(root, name))), name);
    checked++;
  }
  console.log(
    "PASS live snapshot rehearsal in isolated storage",
    checked,
    "matching SHA-256 entries, settings, policy, message and",
    rows.length,
    "records. No differences.",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await button("Back up now").click();
  await seen("Backup verified and saved");
  await page.reload();
  await seen("Studio data protected");
  await snap("home");
  const settings = page
    .locator("section")
    .filter({
      has: page.getByRole("heading", { name: "Automatic backup settings" }),
    })
    .last();
  await settings.getByText("Backup location", { exact: true }).click();
  await settings.locator("summary").last().click();
  await snap("settings", settings);
  await button("Preview retention").click();
  await seen("Retention preview");
  await button("Cancel").click();
  await settings.locator("summary").last().click();
  const history = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Backup history" }) })
    .last();
  await snap("history", history);
  const menu = button(/Backup options for/);
  await menu.click();
  await button("Verify again").click();
  await seen("Verification passed.");
  await page.locator("p.bkFeedback").first().scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
  await snap("verification");
  await menu.click();
  await button("Preview restore").click();
  await seen("Review restore");
  await button("Cancel").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await snap("mobile");
  await snap("mobile-history", history);
  await page.setViewportSize({ width: 1440, height: 980 });
  await button("Today").click();
  await button(/Backup verified/).waitFor();
  await snap("today");
  await button(/Backup verified/).click();
  await seen("Studio data protected");
  assert.deepEqual(errors, []);
  console.log(
    "PASS Backup & Recovery page, history, preview, recheck, Today and mobile",
  );
} finally {
  await browser?.close();
  await server.stop();
  fs.rmSync(root, { recursive: true });
}
