import { createServer } from "node:http";
import express from "express";
import { fileURLToPath } from "node:url";
import { api, gate } from "./api.mjs";
const root = fileURLToPath(new URL(".", import.meta.url));
const dev = process.argv.includes("--dev");
const host = "127.0.0.1",
  port = process.argv.includes("--test-port") ? 0 : dev ? 5173 : 4173;
const hosts = [host + ":" + port];
const app = express();
const dashboard = createServer(app);
app.use(gate(hosts));
if (dev) {
  const backend = express();
  backend.use(
    "/api",
    api(root, hosts, { schedule: !process.argv.includes("--test-port") }),
  );
  const server = backend.listen(0, host, async () => {
    const vite = await import("vite");
    const v = await vite.createServer({
      server: {
        host,
        middlewareMode: true,
        hmr: { host, server: dashboard, clientPort: port || undefined },
        cors: false,
        fs: { allow: [root + "ui", root + "node_modules"] },
        proxy: {
          "/api": {
            target: "http://" + host + ":" + server.address().port,
            changeOrigin: false,
          },
        },
      },
    });
    app.use(v.middlewares);
    launch();
  });
} else {
  app.use(
    "/api",
    api(root, hosts, { schedule: !process.argv.includes("--test-port") }),
  );
  app.use(
    (req, res, next) => {
      res.set(
        "Content-Security-Policy",
        "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'",
      );
      next();
    },
    express.static(root + "dist"),
  );
  launch();
}
function launch() {
  dashboard.listen(port, host, () => {
    hosts[0] = host + ":" + dashboard.address().port;
    console.log("Studio http://" + hosts[0]);
  });
}
