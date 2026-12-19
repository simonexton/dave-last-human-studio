import { Models, SettingsPanel, useProduction } from "./production";
import { useState } from "react";
import { Download, Copy, Columns2, ArrowUpRight } from "lucide-react";
import {
  Entry,
  folder,
  picture,
  technical,
  leaf,
  parent,
  Thumb,
  artUrl,
  copyInstructions,
  selectionZip,
} from "./folderTools";
import { Compare, friendly } from "./artwork";
import { modelPath } from "./catalog.mjs";
import { Mode } from "./importArt";

export function folderLabel(p: string) {
  const raw = leaf(p).replace(/^Daves_/i, "Dave's_");
  const match = raw.match(/^(.*?)(?:_(\d+(?:\.\d+)+))?(?:_V(\d+))?$/i);
  const name = (match?.[1] || raw)
    .replace(/_(Hero|Thin|Full|Young|Leaning)$/i, " — $1")
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2");
  const detail = [
    match?.[2] && "Stage " + match[2],
    match?.[3] && "Version " + match[3],
  ]
    .filter(Boolean)
    .join(" · ");
  return { name, detail };
}
export function packagesFor(items: Entry[]) {
  // Only direct artwork or content in a conventional section is evidence for its parent.
  // A model deep inside Environment must not turn Environment into a package.
  const evidence = new Map<string, Set<string>>();
  const mark = (p: string, flag: string) => {
    if (!evidence.has(p)) evidence.set(p, new Set());
    evidence.get(p)!.add(flag);
  };
  const imported = new Set(
    items.filter((v) => folder(v) && v.package).map((v) => v.path),
  );
  for (const v of items) {
    if (folder(v)) continue;
    if (leaf(v.path) === "TRIPO.json") mark(parent(v.path), "config");
    if (
      leaf(v.path) === "TRIPO.json" ||
      leaf(v.path).toLowerCase() === "codex.md"
    )
      mark(parent(v.path), "brief");
    const image = picture(v) && !technical(v),
      model = modelPath.test(v.path);
    if (!image && !model) continue;
    const dir = parent(v.path);
    mark(dir, image ? "image" : "model");
    if (
      model &&
      !/\/(history|archive|scratch)\//i.test(v.path) &&
      !/^(blender|source|optimised|optimized|history)$/i.test(leaf(dir)) &&
      (/\.blend$/i.test(v.path) || /_V\d+$/i.test(dir))
    )
      mark(dir, "production");
    if (
      model &&
      /^(blender|source)$/i.test(leaf(dir)) &&
      /_V\d+$/i.test(parent(dir))
    )
      mark(parent(dir), "production");
    for (
      let part = dir;
      part !== "Art" && part.includes("/");
      part = parent(part)
    ) {
      if (imported.has(part)) mark(part, "import");
      if (image && /^(design|tripo|references)$/i.test(leaf(part)))
        mark(parent(part), leaf(part).toLowerCase());
      if (model && /^(source|blender|optimised|optimized)$/i.test(leaf(part)))
        mark(parent(part), "model");
    }
  }
  const packages = new Set(
    items
      .filter((v) => folder(v) && (v.preferred || v.created))
      .map((v) => v.path),
  );
  for (const [p, flags] of evidence) {
    const references =
      flags.has("image") ||
      flags.has("design") ||
      flags.has("references") ||
      flags.has("tripo");
    if (
      p === "Art" ||
      /^Art\/(Docs|Scripts|Scratch|Environment|Characters|Tools)$/i.test(p)
    )
      continue;
    if (
      (flags.has("config") && references) ||
      flags.has("import") ||
      flags.has("production") ||
      (flags.has("design") && flags.has("tripo")) ||
      ((references || flags.has("brief")) && flags.has("model")) ||
      (flags.has("brief") && flags.has("tripo")) ||
      (flags.has("references") && flags.has("tripo"))
    )
      packages.add(p);
  }
  return packages;
}
const directions = ["Front", "Back", "Left", "Right"];
function direction(v: Entry) {
  const name = friendly(leaf(v.path));
  return name === "Rear" ? "Back" : directions.includes(name) ? name : "";
}
function reference(relativePath: string) {
  const path = relativePath.replace(/[_./-]+/g, " ");
  return !/\b(concept\w*|screen ?shots?\w*|renders?|previews?|turntables?|thumbnails?|moodboards?|contactsheet|3 4|three quarters?|textures?|maps?|normal|roughness|metallic|albedo|diffuse|ao|displacement|height|opacity|emissive|specular|occlusion|orthosheet|contact sheet|three quarter|3q)\b/i.test(
    path,
  );
}
export function PackageView({
  dir,
  entries,
  preview,
  take,
  show,
  label,
  version,
  versionControl,
}: {
  dir: string;
  entries: Entry[];
  preview: (v: Entry) => void;
  take: (mode: Mode, file?: File) => void;
  show: (s: string) => void;
  label: string;
  version: string;
  versionControl?: React.ReactNode;
}) {
  const [selecting, select] = useState(false),
    [selection, pick] = useState<string[]>([]),
    [compare, split] = useState<Entry[]>([]),
    [requested, notice] = useState(false);
  const relative = (v: Entry) => v.path.slice(dir.length + 1);
  const part = (v: Entry) => relative(v).split("/")[0].toLowerCase();
  const photos = entries.filter((v) => picture(v) && !technical(v));
  const tripo = photos.filter(
    (v) => part(v) === "tripo" && reference(relative(v)),
  );
  const rank = (v: Entry) =>
    direction(v) ? directions.indexOf(direction(v)) : 4;
  tripo.sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path));
  const missing = directions.filter(
    (d) => !tripo.some((v) => direction(v) === d),
  );
  const duplicates = directions.filter(
    (d) => tripo.filter((v) => direction(v) === d).length > 1,
  );
  const shots = photos.filter(
    (v) => part(v) === "screenshots" || part(v) === "review",
  );
  const refs = photos
    .filter((v) => !shots.includes(v) && !tripo.includes(v))
    .sort(
      (a, b) =>
        Number(/concept/i.test(b.path)) - Number(/concept/i.test(a.path)),
    );
  const models = entries.filter(
    (v) =>
      !folder(v) &&
      modelPath.test(v.path) &&
      !["history", "archive", "scratch"].includes(part(v)),
  );
  const doc = entries.find(
    (v) => !folder(v) && relative(v).toLowerCase() === "codex.md",
  );
  const state = useProduction(dir, models, version, show);
  const { data, info, error } = state;
  const [expanded, expand] = useState<boolean>();
  const included = info?.triangles != null;
  const upload = !!(
    version ||
    data?.preferred ||
    models.length ||
    tripo.length ||
    (doc && /\b(3d|models?|blender)\b/i.test(dir)) ||
    entries.some((v) => ["source", "blender"].includes(part(v)))
  );
  const selected = tripo.filter((v) => selection.includes(v.path));
  const zip = (list: Entry[]) =>
    selectionZip(list.map((v) => v.path))
      .then(() => show("ZIP download requested."))
      .catch((e) => show(String(e)));
  function originals() {
    for (const v of tripo) {
      const a = document.createElement("a");
      a.download = leaf(v.path);
      a.href = artUrl(v.path, "download");
      a.click();
    }
    notice(true);
  }
  function gallery(images: Entry[]) {
    const primary = images === tripo;
    return (
      <div className={"artGrid " + (primary ? "directions" : "extras")}>
        {images.map((v) => {
          const name = leaf(v.path);
          const d = primary ? direction(v) : "";
          const duplicate = duplicates.includes(d);
          return (
            <article className="artCard" key={v.path}>
              <button
                className="artOpen"
                aria-label={name}
                title={"View " + name}
                onClick={() => preview(v)}
              >
                <Thumb v={v} />
              </button>
              {primary && selecting && (
                <input
                  type="checkbox"
                  className="artCheck"
                  aria-label={"Select " + name}
                  checked={selected.includes(v)}
                  onChange={(e) =>
                    pick(
                      e.target.checked
                        ? [...selection, v.path]
                        : selection.filter((p) => p !== v.path),
                    )
                  }
                />
              )}
              <div className="packageLabel">
                <b>{d || name.replace(/\.[^.]+$/, "").replace(/_/g, " ")}</b>
                <a
                  className="outlineBtn"
                  aria-label={"Download " + name}
                  title={"Download " + name}
                  download={name}
                  href={artUrl(v.path, "download")}
                >
                  <Download />
                </a>
              </div>
              {duplicate && <small>{relative(v)}</small>}
            </article>
          );
        })}
      </div>
    );
  }
  const n = tripo.length;
  const step = (number: number, title: string) => (
    <h2 className="stageTitle">
      {!!n && !included && <span>{number}</span>}
      {title}
    </h2>
  );
  return (
    <div className="stack packageView">
      <div className="packageHero filters">
        {!!n && refs[0] && (
          <button
            aria-label="View reference artwork"
            title="View reference artwork"
            onClick={() => preview(refs[0])}
          >
            <Thumb v={refs[0]} />
          </button>
        )}
        <h1>{data?.settings.assetName || label}</h1>
        {versionControl ||
          (folderLabel(dir).detail && <span>{folderLabel(dir).detail}</span>)}
      </div>
      {error && <p role="alert">{error}</p>}
      {data?.warning && (
        <p role="alert" className="viewNote">
          {data.warning}
        </p>
      )}
      {data?.missing && (
        <p role="alert" className="viewNote">
          Your preferred model is unavailable. Choose a replacement for Codex.
        </p>
      )}
      {included && (
        <div className="included filters">
          <strong>3D model already included</strong>
          <span>Generation is optional.</span>
          {!!n && (
            <button
              className="link"
              aria-expanded={!!expanded}
              onClick={() => expand(!expanded)}
            >
              {expanded ? "Hide Tripo references" : "View Tripo references"}
            </button>
          )}
        </div>
      )}
      {!!n &&
        (!state.glbs.length ||
          expanded ||
          !!error ||
          (!!info && !included)) && (
          <section className="flowStep stack">
            {!included && step(1, "Create your 3D model")}
            <div className="filters referenceHead">
              <h3>Tripo references</h3>
              <button
                className="link"
                onClick={() => {
                  select(!selecting);
                  pick([]);
                }}
              >
                {selecting ? "Cancel selection" : "Select images"}
              </button>
              {selected.length > 0 && (
                <button className="link" onClick={() => zip(selected)}>
                  Download selected ZIP · {selected.length}
                </button>
              )}
              {selected.length > 1 && (
                <button className="link" onClick={() => split(selected)}>
                  Compare selected
                </button>
              )}
            </div>
            {(!!missing.length || !!duplicates.length) && (
              <p className="viewNote">
                {!!missing.length &&
                  "Views not identified — " + missing.join(", ") + ". "}
                {!!duplicates.length &&
                  "Multiple views found — " +
                    duplicates.join(", ") +
                    ". Check the filenames before uploading."}
              </p>
            )}
            {gallery(tripo)}
            <div className="filters downloadRow">
              <button className="primary" onClick={originals}>
                <Download />
                Download {n} {n === 1 ? "image" : "images"} for Tripo
              </button>
              <a
                className="outlineBtn"
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.tripo3d.ai/"
              >
                Open Tripo <ArrowUpRight />
              </a>
              <button className="link" onClick={() => zip(tripo)}>
                Download ZIP
              </button>
            </div>
            <p>
              {data && data.settings.generationMethod !== "multi-view"
                ? "Recommended method · " + data.settings.generationMethod
                : "Choose Multi-view in Tripo and upload the matching images."}
            </p>
            {data && <SettingsPanel data={data} save={state.save} dir={dir} />}
            {requested && (
              <p className="viewNote" role="status">
                Downloads requested. Check your browser’s downloads. If any are
                missing, use the download icon on each image or choose Download
                ZIP.
              </p>
            )}
          </section>
        )}
      {!n && data && version && (
        <SettingsPanel data={data} save={state.save} dir={dir} />
      )}
      {!n && !included && !!refs.length && (
        <section className="stack">
          <h2>Reference artwork</h2>
          {gallery(refs)}
        </section>
      )}
      <div className="productionSteps">
        {upload && (
          <section className="flowStep stack">
            {step(2, "Your 3D model")}
            <Models
              state={state}
              models={models}
              take={take}
              preview={preview}
              show={show}
              reference={
                refs.find((v) => /concept/i.test(leaf(v.path))) ||
                tripo[0] ||
                refs[0]
              }
            />
          </section>
        )}
        {doc && (
          <section className="flowStep stack">
            {step(3, "Prepare for Codex")}
            <p>
              {data?.preferred
                ? "Preferred model · " +
                  leaf(data.preferred) +
                  (data.missing ? " (missing)" : "")
                : "No preferred model selected. You can still copy the artwork instructions."}
            </p>
            <div className="filters">
              <button
                className="outlineBtn"
                disabled={data?.missing}
                onClick={() => copyInstructions(doc.path, show)}
              >
                <Copy />
                Copy instructions for Codex
              </button>
              <button className="link" onClick={() => preview(doc)}>
                View Codex instructions
              </button>
            </div>
          </section>
        )}
      </div>
      {(((!!n || included) && !!refs.length) ||
        photos.length > 1 ||
        !!shots.length) && (
        <details className="flowStep">
          <summary>Artwork &amp; comparison</summary>
          <div className="stack">
            {photos.length > 1 && (
              <div className="filters">
                <button
                  className="link"
                  onClick={() => split(tripo.length > 1 ? tripo : photos)}
                >
                  <Columns2 />
                  Compare images
                </button>
                {refs.length > 1 && !!n && (
                  <button className="link" onClick={() => split(refs)}>
                    Compare reference artwork
                  </button>
                )}
                {shots.length > 1 && (
                  <button className="link" onClick={() => split(shots)}>
                    Compare screenshots
                  </button>
                )}
                {!!shots.length && !!refs.length && (
                  <button
                    className="link"
                    onClick={() => split([refs[0], ...shots, ...refs.slice(1)])}
                  >
                    Compare with reference artwork
                  </button>
                )}
              </div>
            )}
            {(!!n || included) && !!refs.length && gallery(refs)}
            {!!shots.length && (
              <>
                <h3>In-game screenshots</h3>
                {gallery(shots)}
              </>
            )}
          </div>
        </details>
      )}
      {compare.length > 1 && (
        <Compare
          items={compare.map((v) => ({
            f: { path: v.path, role: v.kind },
            url: artUrl(v.path, "full"),
          }))}
          close={() => split([])}
        />
      )}
    </div>
  );
}
