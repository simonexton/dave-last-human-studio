import { unzipSync } from "fflate";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { fixture, serve, studio } from "./fixture.mjs";
import { readRecords } from "../scripts/library.mjs";

const root = fixture();
const original = readRecords(root);
const server = await serve(root);
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    locale: "en-US",
    timezoneId: "Europe/London",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(10000);
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const find = (text) =>
    page.getByText(text, { exact: false }).first().waitFor();
  const open = async () => {
    await page.goto(server.origin);
    await button("Handoff").click();
    await find("Start a new ChatGPT conversation");
  };
  // An old dev API can serve a newer UI until the Node process restarts.
  await page.route("**/api/state", async (route) => {
    const response = await route.fetch();
    const legacy = await response.json();
    delete legacy.defaultMessage;
    delete legacy.recoveryMessage;
    delete legacy.lastExport;
    await route.fulfill({ response, json: legacy });
  });
  await page.goto(server.origin);
  await button("Handoff").click();
  await find("Handoff needs an updated Studio server");
  assert.equal(await button("Copy message").count(), 0);
  await page.unroute("**/api/state");
  await button("Reload Handoff").click();
  await find("No successful export recorded");
  assert.equal(await page.locator(".recovery-steps>li").count(), 3);
  assert(await button("Download all three documents").isDisabled());
  assert.equal(
    (await page.request.get(server.origin + "/api/chat-documents")).status(),
    409,
  );
  await button("Set up artwork guide").waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "Open ChatGPT" })
      .getAttribute("target"),
    "_blank",
  );
  let release;
  const hold = new Promise((resolve) => {
    release = resolve;
  });
  let requests = 0;
  await page.route("**/api/export", async (route) => {
    requests++;
    await hold;
    await route.continue();
  });
  await button("Refresh documents").click();
  const busy = button("Updating documents...");
  await busy.waitFor();
  assert(await busy.isDisabled());
  assert(await busy.locator("svg").isVisible());
  assert.equal(
    await page.getByText(/Documents successfully updated/).count(),
    0,
  );
  release();
  await find("Documents successfully updated");
  assert.equal(requests, 1);
  const stamp = await page
    .locator(".export-summary time")
    .getAttribute("datetime");
  assert.equal(
    await page.locator(".export-summary time").innerText(),
    await page.evaluate(
      (iso) =>
        new Date(iso).toLocaleString("en-GB", {
          dateStyle: "medium",
          timeStyle: "medium",
        }),
      stamp,
    ),
  );
  await page.unroute("**/api/export");
  const filenames = [
    "START_NEW_CHAT.md",
    "FULL_CONTEXT.md",
    "ARTWORK_GUIDE.md",
  ];
  const downloadBundle = async () => {
    const download = page.waitForEvent("download");
    await button("Download all three documents").click();
    const item = await download;
    const files = unzipSync(fs.readFileSync(await item.path()));
    assert.deepEqual(Object.keys(files).sort(), [...filenames].sort());
    return files;
  };
  const bundle = await downloadBundle();
  for (const file of filenames) {
    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: file }).click();
    const item = await download;
    assert.equal(item.suggestedFilename(), file);
    const bytes = fs.readFileSync(await item.path());
    assert(bytes.equals(bundle[file]));
    if (file === "ARTWORK_GUIDE.md")
      assert.match(bytes.toString(), /front, back, left and right/);
    else assert(bytes.equals(fs.readFileSync(path.join(root, file))));
  }
  await open();
  await find(original.length + " records in full");
  assert.equal(
    await page.locator(".export-summary time").getAttribute("datetime"),
    stamp,
  );
  await page.screenshot({ path: ".local/handoff-desktop.png", fullPage: true });
  await page.route("**/api/export", (route) =>
    route.fulfill({ status: 400, body: "Test write failure" }),
  );
  await button("Refresh documents").click();
  await find("Could not update documents");
  assert.equal(
    await page.locator(".export-summary time").getAttribute("datetime"),
    stamp,
  );
  assert.equal(
    await page.getByText(/Documents successfully updated/).count(),
    0,
  );
  await page.unroute("**/api/export");
  fs.writeFileSync(
    path.join(root, "records", "external-note.json"),
    JSON.stringify({ ...original[0], id: "external-note" }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await find("Your Studio has changed since the last export");
  assert(await button("Download all three documents").isDisabled());
  assert.equal(
    (await page.request.get(server.origin + "/api/chat-documents")).status(),
    409,
  );
  await button("Refresh documents").click();
  await find("Documents successfully updated");
  await find(original.length + 1 + " records in full");
  await open();

  await button("Set up artwork guide").click();
  const guide = page.getByLabel("Artwork guide", { exact: true });
  const savedGuide =
    (await guide.inputValue()) + "\nExtra general reference.\n";
  await guide.fill(savedGuide);
  await page
    .locator("dialog")
    .getByRole("button", { name: "Preview changes" })
    .click();
  await button("Confirm artwork guide").click();
  await find("Guide saved and exports updated.");
  const configured = await downloadBundle();
  assert.equal(
    Buffer.from(configured["ARTWORK_GUIDE.md"]).toString(),
    savedGuide,
  );
  assert(
    Buffer.from(configured["FULL_CONTEXT.md"])
      .toString()
      .includes("Extra general reference."),
  );
  // Use an isolated clipboard substitute to avoid changing the user's clipboard.
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          if (window.denyCopy) throw Error("Denied");
          window.copied = text;
        },
      },
    }),
  );
  const field = page.getByLabel("Starting message", { exact: true });
  const expected = fs
    .readFileSync(path.join(studio, "recovery-message.txt"), "utf8")
    .replaceAll("\r\n", "\n")
    .trimEnd();
  assert(await field.isVisible());
  assert.equal(await field.inputValue(), expected);
  await button("Copy message").click();
  await find("Message copied. Paste this into your new ChatGPT chat.");
  assert.equal(await page.evaluate(() => window.copied), expected);
  await page.evaluate(() => (window.denyCopy = true));
  await button("Copy message").click();
  await find("Clipboard access failed");
  await page.waitForFunction(
    () =>
      document.activeElement instanceof HTMLTextAreaElement &&
      document.activeElement.selectionEnd ===
        document.activeElement.value.length &&
      document.activeElement.selectionStart === 0,
  );
  await button("Edit message").click();
  await field.fill("Do not keep");
  await button("Cancel").click();
  assert.equal(await field.inputValue(), expected);
  await button("Edit message").click();
  const custom = "Dave and Nigel\n\nSimon’s recovery note.";
  await field.fill(custom);
  await button("Save changes").click();
  await find("Starting message saved.");
  await open();

  assert.equal(await field.inputValue(), custom);
  await button("Open Backup & Recovery").click();
  const zip = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download backup" }).click();
  const backup = await (await zip).path();
  await open();
  page.once("dialog", (d) => d.dismiss());
  await button("Restore default message").click();
  assert.equal(await field.inputValue(), custom);
  page.once("dialog", (d) => d.accept());
  await button("Restore default message").click();
  await find("Default message restored.");
  assert.equal(await field.inputValue(), expected);
  await button("Open Backup & Recovery").click();
  await page.locator("input[type=file]").setInputFiles(backup);
  await find("Replace saved recovery message");
  await page.getByRole("checkbox", { name: /newer Studio progress/ }).check();
  await button("Restore reviewed changes").click();
  await page.locator("dialog").waitFor({ state: "detached" });
  await open();

  assert.equal(await field.inputValue(), custom);
  await page
    .getByLabel("Chat suggestions JSON")
    .fill(
      JSON.stringify([{ id: "external-note", title: "Reviewed suggestion" }]),
    );
  await button("Preview JSON").click();
  await find("Reviewed suggestion");
  await button("Apply reviewed changes").click();
  await page.locator("dialog").waitFor({ state: "detached" });
  assert.equal(
    readRecords(root).find((r) => r.id === "external-note").title,
    "Reviewed suggestion",
  );
  assert.deepEqual(
    readRecords(root).filter((r) => r.id !== "external-note"),
    original,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: ".local/handoff-mobile.png", fullPage: true });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert(await button("Copy message").isVisible());
  assert.deepEqual(errors, []);
  console.log(
    "PASS Handoff feedback, downloads, prompt, clipboard fallback, ZIP, JSON, mobile and desktop",
  );
} finally {
  await browser?.close();
  await server.stop();
  fs.rmSync(root, { recursive: true });
}
