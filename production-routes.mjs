import fs from "node:fs";
import { artwork, saveArtwork } from "./scripts/art-settings.mjs";
import { filesFor, categoryOf } from "./ui/catalog.mjs";
import { hash, readRecords } from "./scripts/library.mjs";
import { parseConfig, recommend } from "./ui/tripo.mjs";
import { inspect } from "./model-inspection.mjs";
export function productionRoutes(app, root, resolve) {
  app.post("/art/production", async (req, res) => {
    const { dir, model, change, revision, copy } = req.body;
    if (dir === "Art") throw Error("Choose an artwork package.");
    const folder = resolve(root, dir, true);
    const state = artwork(root);
    const current = state.production?.[dir] || {};
    const project = state.project || {};
    let file = {},
      warning = "";
    if (fs.readdirSync(folder.file).includes("TRIPO.json")) {
      try {
        const cfg = resolve(root, dir + "/TRIPO.json");
        if (cfg.st.size > 32768) throw Error();
        file = parseConfig(fs.readFileSync(cfg.file));
      } catch {
        warning =
          "TRIPO.json is invalid or unavailable. Using Studio recommendations.";
      }
    }
    const version = () => hash(JSON.stringify([current, project, file]));
    function locate(p) {
      if (
        typeof p !== "string" ||
        !p.startsWith(dir + "/") ||
        !p.toLowerCase().endsWith(".glb")
      )
        throw Error("Choose a GLB in this package.");
      return resolve(root, p);
    }
    if (change) {
      if (version() !== revision)
        throw Error("Settings changed. Reopen the package before saving.");
      if (change.project) {
        const { category, value } = change.project;
        state.project = { ...project, [category]: value };
      } else {
        if (change.preferred) {
          const candidate = locate(change.preferred);
          if ((await inspect(candidate)).triangles == null)
            throw Error("Choose a verifiable GLB.");
          const latest = artwork(root);
          if (JSON.stringify(latest) !== JSON.stringify(state))
            throw Error("Settings changed. Reopen the package.");
          locate(change.preferred);
        }
        state.production = {
          ...state.production,
          [dir]: { ...current, ...change },
        };
      }
      saveArtwork(root, state);
      return res.json({ ok: true });
    }
    // Use linked production metadata only when it identifies a single category.
    const categories = new Set(
      readRecords(root)
        .filter(
          (r) =>
            r.kind === "asset" &&
            filesFor(r).some((f) =>
              f.path.toLowerCase().startsWith(dir.toLowerCase() + "/"),
            ),
        )
        .map(categoryOf),
    );
    const map = {
      "Village furniture": "furniture",
      Vehicles: "vehicles",
      Buildings: "buildings",
    };
    const metadata =
      categories.size === 1 ? map[[...categories][0]] : undefined;
    const settings = recommend(dir, file, current.overrides, project, metadata);
    let missing = false;
    if (current.preferred)
      try {
        locate(current.preferred);
      } catch {
        missing = true;
      }
    const path = copy ? current.preferred : model;
    if (copy && missing)
      throw Error(
        "The preferred GLB is unavailable. Choose a replacement before copying.",
      );
    const selected = path ? locate(path) : null;
    const info = selected ? await inspect(selected) : null;
    if (selected) {
      const { st } = locate(path);
      if (
        st.ctimeMs !== selected.st.ctimeMs ||
        st.size !== selected.st.size ||
        st.mtimeMs !== selected.st.mtimeMs
      )
        throw Error("Model changed. Refresh the package.");
    }
    if (copy) {
      if (artwork(root).production?.[dir]?.preferred !== current.preferred)
        throw Error("Preferred model changed. Reopen the package.");
      const budget = settings.targetTriangles;
      const lines = ["The artwork package is located at", "", folder.file, ""];
      if (selected)
        lines.push(
          "Simon’s preferred candidate for inspection (approval is separate)",
          path.split("/").pop(),
          selected.file,
          "Triangles in scene: " + (info.triangles ?? "Unable to verify"),
          "Materials: " + (info.materials ?? "Unable to verify"),
          "Texture dimensions: " + (info.textures ?? "Unable to verify"),
          "",
        );
      else lines.push("Simon has not selected a preferred GLB.", "");
      if (budget)
        lines.push(
          "Recommended triangle budget: " +
            (budget.minimum ? budget.minimum + "–" : "up to ") +
            budget.maximum,
          "",
        );
      lines.push(
        "Review the following production instructions and the associated reference artwork.",
        "",
      );
      return res.json({ heading: lines.join("\n") + "\n" });
    }
    res.json({
      settings,
      file,
      project,
      warning,
      missing,
      preferred: current.preferred,
      overrides: current.overrides,
      info,
      revision: version(),
    });
  });
}
