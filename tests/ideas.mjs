import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fixture, serve } from "./fixture.mjs";
import { readRecords } from "../scripts/library.mjs";
const root = fixture(),
  server = await serve(root);
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => p.getByRole("button", { name, exact: true });
  const click = (name) => button(name).first().click();
  const title = p.getByLabel("What's your idea?", { exact: true });
  const db = () => readRecords(root);
  const fits = async () =>
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("dialog")].every(
            (d) => d.scrollWidth <= d.clientWidth,
          ),
      ),
    );
  const menu = () => p.locator(".ideaMenu summary").first().click();
  const state = async (s) =>
    p
      .locator(".reading")
      .getByText(new RegExp(" · " + s + "$"))
      .first()
      .waitFor();
  await p.goto(server.origin);
  await p.locator(".recent").waitFor();
  await click("Ideas");
  await p.screenshot({ path: ".local/ideas.png" });
  await click("Capture idea");
  await title.waitFor();
  assert(await title.evaluate((el) => el === document.activeElement));
  await p.screenshot({ path: ".local/capture.png" });
  await title.fill("Z temporary");
  await p.keyboard.press("Control+Enter");
  await click("View idea");
  await state("New idea");
  await p.getByText("Record details").click();
  await p.getByText(/Source · Simon — Quick capture/).waitFor();
  const first = db().find((r) => r.title === "Z temporary");
  assert.deepEqual(first, {
    id: first.id,
    kind: "idea",
    decision: "proposed",
    workflow: "ideas",
    title: "Z temporary",
    body: "",
    links: [],
    requires: [],
    conflict: false,
    source: "Simon — Quick capture",
    ideaCategory: "Uncategorised",
    updated: first.updated,
    created: first.updated,
  });
  assert(Date.parse(first.created));
  await click("Edit");
  await p.getByText("Advanced options", { exact: true }).click();
  await p.getByLabel("Flag conflict").check();
  await p.getByLabel("Source", { exact: true }).fill("Manual note");
  await click("Save idea");
  await p.getByText("Needs your attention").waitFor();
  await click("Quick capture");
  assert.equal(await title.inputValue(), "");
  assert.equal(
    await p.getByLabel("Source", { exact: true }).inputValue(),
    "Simon — Quick capture",
  );
  assert.equal(await p.getByLabel("Flag conflict").isChecked(), false);
  await title.fill("ZZ temporary");
  p.once("dialog", (d) => d.dismiss());
  await p.keyboard.press("Escape");
  assert.equal(await title.inputValue(), "ZZ temporary");
  await p.getByLabel("Tell us a little more").fill("**Hidden** path");
  await p
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Wildlife");
  await p.getByLabel("Related to").fill("Nigel");
  await p.locator(".matches button").first().click();
  await button("Save idea").dblclick();
  await click("View idea");
  await p.locator("article strong").waitFor();
  const original = db().find((r) => r.title === "ZZ temporary");
  assert.deepEqual(original.links, ["nigel"]);
  assert.equal(db().filter((r) => r.title === "ZZ temporary").length, 1);
  await click("Edit");
  await title.fill("ZZ temporary rename");
  await click("Save idea");
  await p.getByRole("heading", { name: "ZZ temporary rename" }).waitFor();
  const renamed = db().find((r) => r.id === original.id);
  assert.deepEqual(
    { ...renamed, updated: null },
    { ...original, title: "ZZ temporary rename", updated: null },
  );
  await click("Edit");
  await title.fill(original.title);
  await click("Save idea");
  await click("Develop idea");
  await state("Exploring");
  await click("Ideas");
  await click("Exploring");
  await p.getByLabel("Filter by category").selectOption("Wildlife");
  await p.getByLabel("Search ideas").fill("hidden");
  assert.equal(await p.locator(".ideaTile").count(), 1);
  await click("New ideas");
  await p.getByText(/No ideas here yet/).waitFor();
  await click("All ideas");
  await p.getByLabel("Filter by category").selectOption("");
  await p.getByLabel("Search ideas").fill("temporary");
  await p.getByLabel("Sort ideas").selectOption("Alphabetical");
  assert.equal(
    await p.locator(".ideaTile h3").first().innerText(),
    "Z temporary",
  );
  await p.getByLabel("Sort ideas").selectOption("Recently updated");
  assert.equal(
    await p.locator(".ideaTile h3").first().innerText(),
    "ZZ temporary",
  );
  await click("List");
  await p.reload();
  await click("Ideas");
  await click("Cards");
  await p.getByText("ZZ temporary", { exact: true }).click();
  p.once("dialog", (d) => d.dismiss());
  await click("Approve idea");
  await state("Exploring");
  p.once("dialog", (d) => d.accept());
  await click("Approve idea");
  await state("Approved");
  await menu();
  await click("Park for later");
  await state("Parked");
  await menu();
  await click("Return to ideas");
  await state("Approved");
  await menu();
  await p.locator(".ideaMenu").getByText("Archive", { exact: true }).click();
  await button("Restore").waitFor();
  await click("Archive");
  await click("Archived records");
  await p.getByText("ZZ temporary", { exact: true }).click();
  await click("Restore");
  await state("Approved");
  const edited = db().find((r) => r.id === original.id);
  assert.deepEqual(
    { ...edited, updated: null },
    {
      ...original,
      updated: null,
      archived: false,
      ideaStage: "new",
      decision: "approved",
    },
  );
  await click("Ideas");
  await p.getByText("Z temporary", { exact: true }).click();
  await menu();
  await click("Add to roadmap");
  await p.getByLabel("Title", { exact: true }).fill("Test roadmap");
  await p.getByLabel("Description", { exact: true }).fill("Task details");
  await button("Create task").dblclick();
  await p.getByRole("heading", { name: "Test roadmap" }).waitFor();
  await click("Back");
  await state("Planned");
  await menu();
  assert.equal(await p.getByText("Add to roadmap", { exact: true }).count(), 0);
  await click("Open task");
  await p.getByRole("heading", { name: "Test roadmap" }).waitFor();
  const tasks = db().filter((r) => r.links.includes(first.id));
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].workflow, "planned");
  assert.equal(tasks[0].body, "Task details");
  assert.deepEqual(
    db().find((r) => r.id === first.id),
    {
      ...first,
      updated: db().find((r) => r.id === first.id).updated,
      source: "Manual note",
      conflict: true,
    },
  );
  await p.getByLabel("Search studio").fill("Wildlife");
  await p.getByText("ZZ temporary", { exact: true }).waitFor();
  await click("Ideas");
  await p.setViewportSize({ width: 390, height: 844 });
  await fits();
  await p.screenshot({ path: ".local/mobile-ideas.png" });
  await click("Capture idea");
  await fits();
  await p.screenshot({ path: ".local/mobile-capture.png" });
  await p.keyboard.press("Escape");
  await p.locator(".ideaTile h3").first().click();
  await fits();
  assert.deepEqual(errors, []);
  console.log(
    "PASS idea capture, defaults, keyboard, filters, lifecycle, roadmap, archive, mobile",
  );
} finally {
  await browser?.close();
  await server.stop();
  fs.rmSync(root, { recursive: true });
}
