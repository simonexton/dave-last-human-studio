import { setup, triangle } from "./productionFixture.mjs";
import { studio } from "./fixture.mjs";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { zipSync, unzipSync } from "fflate";
import assert from "node:assert/strict";
import { readRecords } from "../scripts/library.mjs";
const { origin, art, root, close } = await setup();
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1512, height: 1080 } });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", (e) => errors.push(e));
page.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), r.url());
});
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
const click = (name) => button(name).click();
const snap = async (n) => {
  await page.mouse.move(0, 0);
  await page.waitForLoadState("networkidle");
  await page.locator(".packageView img,dialog img").evaluateAll((nodes) =>
    Promise.all(
      nodes.map((el) => {
        el.loading = "eager";
        return el.decode();
      }),
    ),
  );
  await page.screenshot({ path: ".local/workflow-" + n + ".png" });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    n + " overflow",
  );
};
const choose = (f) => page.locator("dialog input[type=file]").setInputFiles(f);
const name = "Wall_2.11.1_V2",
  dir = path.join(art, "Environment", "Boundaries", name);
const source = path.join(
  studio,
  "..",
  "Art",
  "Environment",
  "Boundaries",
  name,
);
const original = readRecords(root);
const guide =
  "# Muddlecombe artwork\n\nKeep the miniature proportions and colours consistent. Preserve source models.";
const contents = {
  [name + "/CODEX.md"]: Buffer.from(
    "# Example production notes\n\nReference only.\n",
  ),
  [name + "/ARTWORK_GUIDE.md"]: Buffer.from(guide),
};
for (const d of ["Design", "Tripo"])
  for (const f of fs.readdirSync(path.join(source, d)))
    if (f.endsWith(".png"))
      contents[name + "/" + d + "/" + f] = fs.readFileSync(
        path.join(source, d, f),
      );
const zip = {
  name: "Artwork.zip",
  mimeType: "application/zip",
  buffer: Buffer.from(zipSync(contents, { level: 0 })),
};
try {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t) => {
          window.copied = t;
        },
      },
    }),
  );
  await page.goto(origin);
  for (const b of ["Assets", "Environment", "Boundaries", "Import ZIP"])
    await click(b);
  await snap("import");
  await choose(zip);
  await page.getByText("6 images · 2 documents").waitFor();
  await page.waitForFunction(
    () => !document.querySelector("dialog button.primary")?.disabled,
  );
  await snap("preview");
  assert(!fs.existsSync(dir));
  await click("Choose folder");
  await page
    .locator(".pickDir")
    .getByText("Environment", { exact: true })
    .click();
  await snap("destination");
  await page
    .locator(".dirGrid")
    .getByText("Boundaries", { exact: true })
    .click();
  await click("Done");
  await click("Import");
  await page.getByText(/imported successfully/).waitFor();
  await button("front.png").waitFor();
  await snap("complete");
  for (const [p, bytes] of Object.entries(contents))
    assert(
      fs
        .readFileSync(path.join(art, "Environment", "Boundaries", p))
        .equals(bytes),
    );
  for (const label of ["Front", "Back", "Left", "Right"])
    await page
      .locator(".packageLabel b")
      .getByText(label, { exact: true })
      .waitFor();
  await page.getByText(/imported successfully/).waitFor({ state: "hidden" });
  await page.locator(".packageView").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    window.scrollTo(
      0,
      document.querySelector(".packageHero").getBoundingClientRect().top +
        window.scrollY -
        100,
    ),
  );
  await snap("overview");
  await page.evaluate(() =>
    window.scrollTo(
      0,
      document.querySelector(".packageView .artGrid").getBoundingClientRect()
        .top +
        window.scrollY -
        160,
    ),
  );
  await snap("tripo");
  const dl = page.waitForEvent("download");
  await click("Download ZIP");
  const downloaded = unzipSync(fs.readFileSync(await (await dl).path()));
  for (const n of ["front", "back", "left", "right"])
    assert(
      Buffer.from(downloaded[n + ".png"]).equals(
        contents[name + "/Tripo/" + n + ".png"],
      ),
    );
  if (!(await page.locator(".packageView > details[open]").count()))
    await page.locator(".packageView > details > summary").click();
  await click("Compare images");
  await page.locator(".comparison").waitFor();
  await page.keyboard.press("Escape");
  if (await page.locator(".packageView").isVisible()) await click("More");
  await click("Import ZIP");
  await choose(zip);
  await page.getByText(/identical contents/).waitFor();
  await click("Open existing folder");
  await click("Upload 3D model");
  await choose({
    name: "Tripo export.glb",
    mimeType: "model/gltf-binary",
    buffer: triangle(),
  });
  await page.getByLabel(/Model filename/).fill("Sample model");
  await snap("model");
  await click("Upload");
  await click("Preview model");
  await page.getByText(/Static preview/).waitFor();
  assert(
    fs
      .readFileSync(path.join(dir, "Source", "Sample model.glb"))
      .equals(triangle()),
  );
  await page.keyboard.press("Escape");
  await click("More");
  await click("Add screenshots");
  await choose({
    name: "Preview.png",
    mimeType: "image/png",
    buffer: contents[name + "/Tripo/left.png"],
  });
  await click("Upload");
  if (!(await page.locator(".packageView > details[open]").count()))
    await page.locator(".packageView > details > summary").click();
  await click("Compare with reference artwork");
  await page.locator(".comparison").waitFor();
  await page.keyboard.press("Escape");
  await click("Copy instructions for Codex");
  await page
    .getByText("Instructions copied. Paste them into Game Codex.")
    .waitFor();
  const t = await page.evaluate(() => window.copied);
  assert(
    t.includes(dir) && t.endsWith(contents[name + "/CODEX.md"].toString()),
  );
  await click("More");
  await click("View artwork guide");
  assert(
    !fs.existsSync(path.join(root, "artwork.local")) ||
      JSON.parse(fs.readFileSync(path.join(root, "artwork.local"))).guides
        .length === 0,
  );
  await click("Use as Studio artwork guide");
  await click("Confirm artwork guide");
  await page.getByText(/Studio artwork guide saved/).waitFor();
  await page.keyboard.press("Escape");
  assert(
    fs.readFileSync(path.join(root, "FULL_CONTEXT.md"), "utf8").includes(guide),
  );
  assert(
    fs
      .readFileSync(path.join(root, "START_NEW_CHAT.md"), "utf8")
      .includes("handcrafted miniature"),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  if (await page.locator(".packageView").isVisible()) await click("More");
  await click("Import ZIP");
  await snap("mobile-import");
  await click("Cancel");
  await page.setViewportSize({ width: 1512, height: 1080 });
  await page.locator(".artBar nav").getByText("Art", { exact: true }).click();
  assert.equal(
    await page
      .locator(".recentArt")
      .getByRole("button", { name: "Wall_2.11.1_V2", exact: true })
      .count(),
    1,
  );
  assert.equal(
    await page
      .locator(".recentArt")
      .getByText("Design", { exact: true })
      .count(),
    0,
  );
  assert.equal(await page.locator(".recentArt article").count(), 1);
  await click("Environment");
  await click("Boundaries");
  if (await page.locator(".packageView").isVisible()) await click("More");
  await click("Import ZIP");
  await choose(zip);
  await page.getByText(/identical contents/).waitFor();
  await click("Import as a new version");
  assert.equal(
    await page.getByLabel("Artwork folder name").inputValue(),
    "Wall_2.11.1_V3",
  );
  await click("Cancel");
  await click("More");
  await click("New folder");
  await page.getByLabel("Folder name", { exact: true }).fill("Study");
  await click("Create folder");
  await page.locator(".artBar").getByText("Study", { exact: true }).waitFor();
  await click("More");
  await click("Upload files");
  const pic = contents[name + "/Tripo/front.png"];
  await choose([
    { name: "sample.png", mimeType: "image/png", buffer: pic },
    { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("Notes") },
  ]);
  await click("Upload");
  await button("sample.png").waitFor();
  assert(
    fs
      .readFileSync(
        path.join(art, "Environment", "Boundaries", "Study", "sample.png"),
      )
      .equals(pic),
  );
  const data = await page.evaluateHandle(
    (bytes) => {
      const d = new DataTransfer();
      d.items.add(
        new File([new Uint8Array(bytes)], "Sketch.zip", {
          type: "application/zip",
        }),
      );
      return d;
    },
    Array.from(zipSync({ "readme.md": Buffer.from("hello") })),
  );
  await page
    .locator(".pageTitle")
    .dispatchEvent("drop", { dataTransfer: data });
  await page.getByText("1 document", { exact: true }).waitFor();
  await click("Cancel");
  await click("More");
  await click("Upload files");
  await click("Choose folder");
  await page
    .locator("dialog")
    .getByRole("button", { name: "New folder" })
    .click();
  await page.getByLabel("New destination folder").fill("Second study");
  await click("Create folder");
  await page.locator(".crumbs").getByText("Second study").waitFor();
  await click("Cancel");
  assert(
    fs.existsSync(
      path.join(art, "Environment", "Boundaries", "Study", "Second study"),
    ),
  );
  await click("Handoff");
  await page
    .getByRole("link", { name: "ARTWORK_GUIDE.md", exact: true })
    .waitFor();
  await page.locator(".guidePanel").scrollIntoViewIfNeeded();
  await snap("handoff");
  assert.equal(
    await (await page.request.get(origin + "/api/export-guide")).text(),
    guide,
  );
  assert.deepEqual(readRecords(root), original);
  assert.deepEqual(errors, []);
  console.log(
    "PASS isolated ZIP preview, picker, import, grouped recents, downloads, GLB upload and preview, Codex, guide, mobile, duplicate versions, folders, multi-upload and drag/drop",
  );
} catch (e) {
  console.log((await page.locator("body").innerText()).slice(-740));
  throw e;
} finally {
  await browser.close();
  await close();
}
