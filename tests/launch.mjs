import { spawn } from "node:child_process";
import { chromium } from "playwright";
import assert from "node:assert/strict";
for (const dev of [true, false]) {
  const child = spawn(
    process.execPath,
    ["server.mjs", "--test-port", ...(dev ? ["--dev"] : [])],
    { windowsHide: true, stdio: ["ignore", "pipe", "inherit"] },
  );
  let browser;
  try {
    const url = await new Promise((resolve, reject) => {
      child.on("exit", () => reject(Error("Server stopped")));
      child.stdout.on("data", (b) => {
        const url = String(b).match(/http:\/\/127.0.0.1:\d+/);
        if (url) resolve(url[0]);
      });
    });
    browser = await chromium.launch({ channel: "msedge" });
    const page = await browser.newPage();
    page.on("pageerror", console.error);
    page.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    await page.goto(url);
    await page.getByText("Hello, Simon.").waitFor({ timeout: 18000 });
    assert(
      await page.evaluate(async () => {
        const { records, version } = await (await fetch("/api/state")).json();
        const response = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Studio": "local" },
          body: JSON.stringify({ version, rows: [records[0]], preview: true }),
        });
        return (
          response.ok && (await response.json()).after.length === records.length
        );
      }),
    );
    console.log("PASS launch and read-only import preview", url);
  } finally {
    await browser?.close();
    child.kill();
  }
}
