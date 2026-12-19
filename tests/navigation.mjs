import { chromium } from "playwright";
import { serve, studio } from "./fixture.mjs";
import { setup, triangle } from "./productionFixture.mjs";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import sharp from "sharp";

const server = await serve(studio);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1512, height: 1040 } });
page.setDefaultTimeout(8500);
const errors = [];
page.on("pageerror", (e) => errors.push(e));
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const crumb = page.locator(".artBar [aria-current=location]");
const search = page.getByLabel("Search Art", { exact: true });
const rootFolders = [
  "Characters",
  "Docs",
  "Environment",
  "Scratch",
  "Scripts",
  "Tools",
];
async function root() {
  await page.getByRole("heading", { name: "My Art Folders" }).waitFor();
  await page
    .locator(".artBar nav button:only-child")
    .filter({ hasText: /^Art$/ })
    .waitFor();
  assert.equal(await crumb.innerText(), "Art");
  for (const n of rootFolders) await button(n).waitFor();
  assert.equal(await search.inputValue(), "");
  assert.equal(
    await page.getByLabel("Show technical files").isChecked(),
    false,
  );
  await page.waitForFunction(() => scrollY === 0);
}
async function snap(name) {
  await page.mouse.move(0, 0);
  await page.waitForLoadState("networkidle");
  await page.locator(".artBrowser img").evaluateAll((imgs) =>
    Promise.all(
      imgs.map((img) => {
        img.loading = "eager";
        return img.decode().catch(() => {});
      }),
    ),
  );
  await page.screenshot({
    path: ".local/nav-" + name + ".png",
    fullPage: name !== "navigation",
  });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name,
  );
}
const wall = "Wall_2.11.1_V2";
async function openWall() {
  await click("Environment");
  await click("Boundaries");
  await click(wall);
}
let test;
try {
  await page.goto(server.origin);
  await page.evaluate(() => {
    localStorage.assetView = "library";
    localStorage.artDir = "Art/Docs";
    localStorage["artScroll:Art"] = "560";
  });
  await page.reload();
  await click("Assets");
  await root();
  await snap("home");
  await click("Docs");
  await button("ARTWORK_GUIDE.md").waitFor();
  await button("Briefs").waitFor();
  assert.equal(await button("Upload 3D model").count(), 0);
  assert.equal(await button("Overview").count(), 0);
  await snap("docs");
  await click("ARTWORK_GUIDE.md");
  await page
    .getByText(/Current Studio artwork guide|Use as Studio artwork guide/)
    .first()
    .waitFor();
  await page.keyboard.press("Escape");
  await click("Art Folders");
  await root();
  for (const name of rootFolders.filter((n) => n !== "Docs")) {
    await click(name);
    assert.equal(await button("Upload 3D model").count(), 0);
    await click("Home");
    await root();
  }
  await openWall();
  await click("View Tripo references");
  for (const n of ["front", "back", "left", "right"])
    await button(n + ".png").waitFor();
  for (const n of [
    "Upload new version",
    "Download 4 images for Tripo",
    "View reference artwork",
    "Copy instructions for Codex",
    "More",
  ])
    await button(n).waitFor();
  await snap("overview");
  await click("Ideas");
  await click("Assets");
  await root();
  await click("Environment");
  await click("Boundaries");
  await click("Assets");
  await root();
  await search.fill("Wall_2.11.1");
  await click(wall);
  await click("Files & folders");
  assert.equal(await search.inputValue(), "");
  await click("Overview");
  await click("Home");
  await root();
  await click("Environment");
  await page.evaluate(() => window.scrollTo(0, 460));
  await page.waitForFunction(() => scrollY === 460);
  await button("Boundaries").evaluate((el) => el.click());
  await page.goBack();
  await page.waitForFunction(() => scrollY === 460);
  await page.goForward();
  assert.equal(await crumb.innerText(), "Boundaries");
  await click(wall);
  await click("Files & folders");
  await button("Design").waitFor();
  await snap("files");
  await click("Home");
  await openWall();
  await button("Design").waitFor();
  await click("Overview");
  await click("View Tripo references");
  await button("front.png").waitFor();
  await page
    .locator(".artBar nav")
    .getByText("Environment", { exact: true })
    .click();
  await click("Trees");
  await page.getByText("English Oak — Hero", { exact: true }).first().waitFor();
  await click("Home");
  await click("List");
  await click("More");
  await page.getByLabel("Show technical files").check();
  await search.fill("abc");
  await click("Art Folders");
  await root();
  assert.equal(await button("List").getAttribute("aria-pressed"), "true");
  await click("Grid");
  await openWall();
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("navigation");
  await click("Home");
  await root();
  test = await setup();
  const write = (p, data) => {
    const file = path.join(test.art, p);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  };
  const pic = await sharp({
    create: { width: 12, height: 10, channels: 3, background: "tan" },
  })
    .png()
    .toBuffer();
  write("Notes/CODEX.md", "Just a document");
  write("Notes/ARTWORK_GUIDE.md", "Example");
  write("Mixed/DESIGN/ref.png", pic);
  write("Mixed/tripo/front.png", pic);
  write("Model and image/ref.png", pic);
  write("Model and image/model.glb", triangle());
  write("Hidden/map_normal.png", pic);
  fs.mkdirSync(path.join(test.art, "Empty"));
  await page.setViewportSize({ width: 1300, height: 960 });
  await page.goto(test.origin);
  await click("Assets");
  for (const n of ["Mixed", "Model and image"]) {
    await click(n);
    await button("Overview").waitFor();
    if (n === "Mixed") {
      await button("Download 1 image for Tripo").waitFor();
      await page.getByText(/Views not identified.*Back, Left, Right/).waitFor();
    } else {
      assert.equal(await page.locator(".directions").count(), 0);
      await button("Preview model").waitFor();
    }
    await click("Home");
  }
  await click("Notes");
  assert.equal(await button("Upload 3D model").count(), 0);
  await click("Home");
  await click("Empty");
  await page.getByText("This folder is empty.").waitFor();
  await click("Home");
  await click("Hidden");
  await page.getByText(/Only supporting files/).waitFor();
  await click("More");
  await page.getByLabel("Show technical files").check();
  await button("map_normal.png").waitFor();
  await click("More");
  await click("Refresh");
  await page.getByText(/Folder refreshed/).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS A–H, scroll restoration, top-level listings, list preference, Docs, package evidence, empty and hidden states, desktop and mobile",
  );
} finally {
  await browser.close();
  await server.stop();
  await test?.close();
}
