import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { api } from "../api.mjs";
export const studio = fileURLToPath(new URL("../", import.meta.url));
export function fixture() {
  fs.mkdirSync(path.join(studio, ".local"), { recursive: true });
  const root = fs.mkdtempSync(path.join(studio, ".local", "test-"));
  for (const d of ["archive", "records"])
    fs.cpSync(path.join(studio, d), path.join(root, d), { recursive: true });
  return root;
}
export async function serve(root, options) {
  const app = express(),
    hosts = [];
  app.use("/api", api(root, hosts, options));
  app.use(express.static(path.join(studio, "dist")));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  hosts.push("127.0.0.1:" + server.address().port);
  return {
    origin: "http://" + hosts[0],
    stop: () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  };
}
