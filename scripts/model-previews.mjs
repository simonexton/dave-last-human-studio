// Explicit local cache rebuild. Render embedded meshes with Studio's own WebGL module.
import { chromium } from "playwright";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { atomic, safe, readRecords } from "./library.mjs";
import { filesFor } from "../ui/catalog.mjs";
import { checkFiles } from "../media.mjs";
import { serve } from "../tests/fixture.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const assets = readRecords(root).filter(
  (r) => r.kind === "asset" && !r.archived,
);
const { files } = await checkFiles(root, assets);
const browser = await chromium.launch({ channel: "msedge" });
const server = await serve(root);
try {
  const page = await browser.newPage();
  await page.route("**/viewer.mjs", (route) =>
    route.fulfill({
      path: safe(root, "ui/glb.mjs"),
      contentType: "text/javascript",
    }),
  );
  await page.route(server.origin + "/", (route) =>
    route.fulfill({
      body: '<canvas style="width:400px;height:300px"></canvas>',
      contentType: "text/html",
    }),
  );
  await page.goto(server.origin);
  fs.mkdirSync(safe(root, ".local/thumbs"), { recursive: true });
  const rendered = new Set();
  for (const r of assets) {
    const f = filesFor(r).find(
      (f) =>
        f.path.startsWith("Game/") &&
        f.path.endsWith(".glb") &&
        files[f.path]?.size <= 64000000,
    );
    if (!f || rendered.has(f.path)) continue;
    rendered.add(f.path);
    try {
      const image = await page.evaluate(
        async (link) => {
          const canvas = document.querySelector("canvas");
          const { loadModel } = await import("/viewer.mjs");
          const draw = await loadModel(
            canvas,
            link,
            new AbortController().signal,
          );
          draw(-18, 9, 1);
          return canvas.toDataURL("image/webp", 0.86).split(",")[1];
        },
        "/api/media?" +
          new URLSearchParams({ id: r.id, p: f.path, mode: "download" }),
      );
      atomic(
        root,
        ".local/thumbs/model-" + files[f.path].key + ".webp",
        Buffer.from(image, "base64"),
      );
      console.log("Rendered", r.title);
    } catch (e) {
      console.log("Skipped", r.title, e.message);
    }
    await page.reload();
  }
} finally {
  await browser.close();
  await server.stop();
}
