import { ModelThumb } from "./modelThumb";
import { useEffect, useState } from "react";
import { Box, Ellipsis, Upload, Eye } from "lucide-react";
import { Entry, leaf, artUrl, Thumb } from "./folderTools";
import { request } from "./model";
import { Modal } from "./parts";
import { advice, choices, recommend } from "./tripo.mjs";
import { Mode } from "./importArt";

type Settings = {
  category?: string;
  generationMethod: string;
  exportFormat: string;
  retopology: string;
  targetTriangles?: { minimum?: number; maximum: number };
  topology: string;
  textureResolution?: number;
  redMultiplier: number;
  pbr?: boolean;
  rigging?: boolean;
  animation?: boolean;
  suggestedFilename: string;
  notes?: string[];
  assetName?: string;
};
type Info = {
  triangles?: number;
  unique?: number;
  vertices?: number;
  meshes?: number;
  instances?: number;
  materials?: number;
  textures?: string;
  preview: boolean;
  animation?: boolean;
  rigging?: boolean;
  size: number;
};
type Data = {
  path?: string;
  settings: Settings;
  file: Partial<Settings>;
  overrides?: Partial<Settings>;
  project: Record<string, Partial<Settings>>;
  preferred?: string;
  missing: boolean;
  info?: Info;
  warning: string;
  revision: string;
};
type Save = (change: object) => Promise<void>;
const num = (n?: number) =>
  n == null ? "Unable to verify" : n.toLocaleString("en-GB");
const yn = (v?: boolean) => (v == null ? "Unspecified" : v ? "Yes" : "No");
const target = (s: Settings) =>
  s.targetTriangles
    ? (s.targetTriangles.minimum
        ? num(s.targetTriangles.minimum) + "–"
        : "Up to ") + num(s.targetTriangles.maximum)
    : "No target set";
const texture = (s: Settings) =>
  s.textureResolution ? s.textureResolution + " px" : "Unspecified";
const title = (s: string) =>
  s.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase());
const retro = (v: string) =>
  ({
    if_above_target: "Only above target",
    always: "Recommended",
    never: "Skip",
  })[v] || v;
const size = (n: number) =>
  n < 1024
    ? n + " bytes"
    : n < 1048576
      ? (n / 1024).toFixed(1) + " KB"
      : (n / 1048576).toFixed(1) + " MB";
function Facts({
  values,
}: {
  values: Record<string, string | number | undefined>;
}) {
  return (
    <dl className="productionFacts">
      {Object.entries(values).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? "Unable to verify"}</dd>
        </div>
      ))}
    </dl>
  );
}
function Optimise({ s }: { s: Settings }) {
  return (
    <p>
      Keep a separate high-resolution original. Open Retopology in Tripo, select{" "}
      {title(s.topology)} topology and aim for{" "}
      {s.targetTriangles ? target(s) + " triangles" : "a suitable count"}. Check
      for lost details before exporting a textured {s.exportFormat}
      {s.textureResolution ? " at " + texture(s) : ""}.
    </p>
  );
}
function Editor({
  data,
  dir,
  save,
  close,
}: {
  data: Data;
  dir: string;
  save: Save;
  close: () => void;
}) {
  const [project, scope] = useState(false),
    [s, set] = useState(data.settings),
    [error, report] = useState("");
  function defaults(category: string, global: boolean) {
    if (!category)
      return {
        ...s,
        category: undefined,
        targetTriangles: undefined,
        textureResolution: undefined,
      };
    const preset = recommend(dir, {}, { category }, data.project) as Settings;
    if (global) return preset;
    return {
      ...s,
      category,
      targetTriangles: preset.targetTriangles,
      textureResolution: preset.textureResolution,
      redMultiplier: preset.redMultiplier,
    };
  }
  const update = (k: string, v: unknown) => set({ ...s, [k]: v });
  async function submit(reset = false) {
    const { category, targetTriangles, textureResolution, redMultiplier } = s;
    const value = {
      schemaVersion: 1,
      targetTriangles,
      textureResolution,
      redMultiplier,
    };
    const { assetName, notes, ...settings } = s;
    if (
      !reset &&
      targetTriangles &&
      (!targetTriangles.maximum ||
        (targetTriangles.minimum ?? 0) > targetTriangles.maximum)
    ) {
      report("Set a maximum at least as large as the minimum.");
      return;
    }
    try {
      await save(
        project
          ? { project: { category, value } }
          : {
              overrides: reset
                ? { schemaVersion: 1 }
                : {
                    ...settings,
                    category: settings.category || undefined,
                    schemaVersion: 1,
                  },
            },
      );
      close();
    } catch (e) {
      report(String(e));
    }
  }
  return (
    <Modal close={close}>
      <form
        className="stack settingsEditor"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <h2>Edit recommendations</h2>
        <div className="filters">
          {["This package", "Project defaults"].map((name, i) => (
            <button
              type="button"
              key={name}
              className={project === !!i ? "primary" : "outlineBtn"}
              onClick={() => {
                scope(!!i);
                set(
                  i
                    ? defaults(s.category || "small props", true)
                    : data.settings,
                );
                report("");
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <p>
          {project
            ? "Change the starting budget for this category. Package settings take priority."
            : "Saved in Studio. The original artwork and TRIPO.json stay unchanged."}
        </p>
        <div className="editFields">
          <label>
            Category
            <select
              required={project}
              value={s.category || ""}
              onChange={(e) => set(defaults(e.target.value, project))}
            >
              {!project && <option value="">Uncategorised</option>}
              {choices.category.map((c) => (
                <option key={c} value={c}>
                  {title(c)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Texture resolution
            <select
              value={s.textureResolution || ""}
              onChange={(e) =>
                update("textureResolution", Number(e.target.value) || undefined)
              }
            >
              <option value="">Unspecified</option>
              {choices.textureResolution.map((v) => (
                <option key={v} value={v}>
                  {v} px
                </option>
              ))}
            </select>
          </label>
          {(["minimum", "maximum"] as const).map((k) => (
            <label key={k}>
              {title(k)} triangles
              <input
                type="number"
                min={k === "minimum" ? 0 : 1}
                max={100000000}
                required={
                  k === "maximum" && (project || !!s.targetTriangles?.minimum)
                }
                value={s.targetTriangles?.[k] ?? ""}
                onChange={(e) =>
                  update(
                    "targetTriangles",
                    k === "maximum" && !e.target.value
                      ? undefined
                      : {
                          ...s.targetTriangles,
                          [k]: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        },
                  )
                }
              />
            </label>
          ))}
          <label>
            Red threshold × maximum
            <input
              required
              type="number"
              min="1.1"
              step="0.1"
              max="10"
              value={s.redMultiplier || ""}
              onChange={(e) => update("redMultiplier", Number(e.target.value))}
            />
          </label>
          {!project && (
            <>
              {(
                [
                  "generationMethod",
                  "exportFormat",
                  "retopology",
                  "topology",
                ] as const
              ).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Generation method",
                      "Export format",
                      "Retopology",
                      "Topology",
                    ][i]
                  }
                  <select
                    value={s[k]}
                    onChange={(e) =>
                      k === "exportFormat"
                        ? set({
                            ...s,
                            exportFormat: e.target.value,
                            suggestedFilename: s.suggestedFilename.replace(
                              /\.[^.]+$/,
                              "." + e.target.value.toLowerCase(),
                            ),
                          })
                        : update(k, e.target.value)
                    }
                  >
                    {choices[k].map((v) => (
                      <option key={v} value={v}>
                        {k === "retopology" ? retro(v) : title(v)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              {(["pbr", "rigging", "animation"] as const).map((k) => (
                <label key={k}>
                  {k === "pbr" ? "PBR" : title(k)}
                  <select
                    value={yn(s[k])}
                    onChange={(e) =>
                      update(
                        k,
                        e.target.value === "Unspecified"
                          ? undefined
                          : e.target.value === "Yes",
                      )
                    }
                  >
                    <option>Unspecified</option>
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </label>
              ))}
              <label>
                Suggested filename
                <input
                  required
                  value={s.suggestedFilename}
                  onChange={(e) => update("suggestedFilename", e.target.value)}
                />
              </label>
            </>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="filters">
          <button className="primary">
            {project ? "Save category defaults" : "Save recommendations"}
          </button>
          {!project && (
            <button type="button" className="link" onClick={() => submit(true)}>
              Restore package defaults
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
export function SettingsPanel({
  data,
  dir,
  save,
}: {
  data: Data;
  dir: string;
  save: Save;
}) {
  const [edit, open] = useState(false);
  const s = data.settings;
  return (
    <div className="recommendations stack">
      <div className="filters">
        <h3>Recommended Tripo settings</h3>
        <button className="link" onClick={() => open(true)}>
          Edit recommendations
        </button>
      </div>
      <Facts
        values={{
          Category: s.category ? title(s.category) : "Not set",
          Method: title(s.generationMethod),
          Export: s.exportFormat,
          Retopology: retro(s.retopology),
          Triangles: target(s),
          Topology: title(s.topology),
          Textures: texture(s),
          PBR: yn(s.pbr),
          Rigging: yn(s.rigging),
          Animation: yn(s.animation),
          "Suggested filename": s.suggestedFilename,
        }}
      />
      {s.notes?.length ? (
        <ul className="list-disc pl-5">
          {s.notes.map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
      ) : null}
      <details>
        <summary>How to export from Tripo</summary>
        <ol className="list-decimal pl-5">
          <li>Upload the matching reference images.</li>
          <li>Generate the model using {title(s.generationMethod)}.</li>
          <li>Inspect the geometry from all sides.</li>
          <li>Check the triangle count against your budget.</li>
          <li>
            Save a separate high-resolution original before optimising. Use
            Retopology if recommended.
          </li>
          <li>Choose {title(s.topology)} topology where appropriate.</li>
          <li>
            Choose a suitable target
            {s.targetTriangles ? " of " + target(s) + " triangles" : ""}.
          </li>
          <li>Check that important details are preserved.</li>
          <li>
            Export the textured {s.exportFormat} as {s.suggestedFilename}.
          </li>
          <li>Upload the model into Studio and preview it.</li>
        </ol>
      </details>
      {edit && (
        <Editor data={data} dir={dir} save={save} close={() => open(false)} />
      )}
    </div>
  );
}
export function useProduction(
  dir: string,
  models: Entry[],
  version: string,
  show: (msg: string) => void,
) {
  const [data, set] = useState<Data>(),
    [choice, choose] = useState(""),
    [error, report] = useState(""),
    [rev, reload] = useState(0);
  const glbs = models
    .filter((v) => /\.glb$/i.test(v.path))
    .sort(
      (a, b) =>
        Number(b.path.startsWith(dir + "/Source/")) -
        Number(a.path.startsWith(dir + "/Source/")),
    );
  const keys = glbs.map((v) => v.key).join("-");
  const selected =
    glbs.find((v) => v.path === (choice || data?.preferred)) || glbs[0];
  useEffect(() => {
    let live = true;
    report("");
    request("art/production", { dir, model: selected?.path })
      .then((r) => {
        if (live) set({ ...r, path: selected?.path });
      })
      .catch((e) => {
        if (live) report(String(e));
      });
    return () => {
      live = false;
    };
  }, [dir, selected?.path, keys, version, rev]);
  async function save(change: object) {
    await request("art/production", { dir, change, revision: data?.revision });
    reload((n) => n + 1);
    show("Studio preferences saved.");
  }
  const info = !error && data?.path === selected?.path ? data?.info : undefined;
  return { data, dir, selected, glbs, choose, save, info, error };
}
export function Models({
  state,
  models,
  take,
  preview,
  show,
  reference,
}: {
  state: ReturnType<typeof useProduction>;
  models: Entry[];
  take: (mode: Mode, file?: File) => void;
  preview: (v: Entry) => void;
  show: (s: string) => void;
  reference?: Entry;
}) {
  const { data, selected: v, glbs, choose, info, save } = state;
  const [details, open] = useState(""),
    [edit, setEdit] = useState(false);
  const s = data?.settings;
  const working = models.filter((x) => !glbs.includes(x));
  const [tone, status, tip] = s ? advice(info?.triangles, s) : [];
  const drop = (
    <div
      className="modelDrop"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const files = e.dataTransfer.files;
        if (files.length !== 1) {
          show("Drop one model at a time.");
          return;
        }
        take("model", files[0]);
      }}
    >
      <button className="outlineBtn" onClick={() => take("model")}>
        <Upload />
        {v ? "Upload new version" : "Upload 3D model"}
      </button>
      <small>or drop a {s?.exportFormat || "GLB"} here</small>
    </div>
  );
  return (
    <>
      {glbs.length > 1 && (
        <label>
          Model version
          <select value={v.path} onChange={(e) => choose(e.target.value)}>
            {glbs.map((g) => (
              <option value={g.path} key={g.path}>
                {g.path.slice(state.dir.length + 1)}
                {g.path === data?.preferred ? " · For Codex" : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {v && (
        <>
          <div className="modelSummary">
            <div className="miniModel">
              <ModelThumb id={v.key}>
                {v.preview ? (
                  <Thumb v={v} />
                ) : reference ? (
                  <>
                    <Thumb v={reference} />
                    <small>Reference</small>
                  </>
                ) : (
                  <Box />
                )}
              </ModelThumb>
            </div>
            <div>
              <b>
                {leaf(v.path)
                  .replace(/\.glb$/i, "")
                  .replace(/_/g, " ")}
              </b>
              <p>GLB · {size(v.size)}</p>
              {info?.triangles != null && (
                <p>
                  {num(info.triangles)} triangles · {info.textures}
                </p>
              )}
              {info?.preview && (
                <button className="primary" onClick={() => preview(v)}>
                  <Eye />
                  Preview model
                </button>
              )}
            </div>
            <details className="modelMore">
              <summary aria-label="Model options" title="Model options">
                <Ellipsis />
              </summary>
              <div
                className="paper stack"
                onClick={(e) => {
                  e.currentTarget.closest("details")!.open = false;
                }}
              >
                <a className="link" download href={artUrl(v.path, "download")}>
                  Download original
                </a>
                <button
                  className="link"
                  onClick={() =>
                    request("art/path", { path: v.path })
                      .then((r) => navigator.clipboard.writeText(r.path))
                      .then(() => show("Model path copied."))
                      .catch((e) => show(String(e)))
                  }
                >
                  Copy model path
                </button>
                <button
                  className="link"
                  onClick={() => open("Technical details")}
                >
                  View technical details
                </button>
                <button
                  className="link"
                  onClick={() =>
                    request("art/path", {
                      path: v.path.slice(0, v.path.lastIndexOf("/")),
                      folder: true,
                      open: true,
                    }).catch((e) => show(String(e)))
                  }
                >
                  Open containing folder
                </button>
                <button
                  className="link"
                  onClick={() => open("File information")}
                >
                  View file information
                </button>
              </div>
            </details>
          </div>
          {details && (
            <Modal close={() => open("")}>
              <div className="stack">
                <h2>{details}</h2>
                <p>
                  {v.path} · {num(v.size)} bytes
                </p>
                {details === "Technical details" && (
                  <Facts
                    values={{
                      "Scene triangles": num(info?.triangles),
                      "Unique mesh triangles": num(info?.unique),
                      "Vertex entries": num(info?.vertices),
                      Meshes: info?.meshes,
                      Instances: info?.instances,
                      Materials: info?.materials,
                      Textures: info?.textures,
                      Animations:
                        info?.animation === undefined
                          ? undefined
                          : yn(info.animation),
                      Skinning:
                        info?.rigging === undefined
                          ? undefined
                          : yn(info.rigging),
                    }}
                  />
                )}
              </div>
            </Modal>
          )}
          {info && s && (
            <div className={"recommendation " + tone}>
              <b>{status}</b>
              <p>{tip}</p>
              <small>
                {s.category ? title(s.category) + " · " : ""}
                {target(s)} {s.targetTriangles ? "triangles" : ""}. Check
                appearance and materials too.
              </small>
              {(((tone === "amber" || tone === "red") &&
                s.retopology !== "never") ||
                s.retopology === "always") && <Optimise s={s} />}
              {!info.preview && (
                <p>
                  Interactive preview unavailable. Inspect the original before
                  use.
                </p>
              )}
            </div>
          )}
          <div className="filters">
            {data?.preferred === v.path && !data.missing ? (
              <b>Preferred for Codex</b>
            ) : (
              <button
                className="outlineBtn"
                disabled={info?.triangles == null}
                onClick={() =>
                  save({ preferred: v.path }).catch((e) => show(String(e)))
                }
              >
                Use this model for Codex
              </button>
            )}
            {s && (
              <button className="link" onClick={() => setEdit(true)}>
                Edit budget
              </button>
            )}
          </div>
          {edit && data && (
            <Editor
              data={data}
              dir={state.dir}
              save={save}
              close={() => setEdit(false)}
            />
          )}
        </>
      )}
      {drop}
      {!!working.length && (
        <details>
          <summary>Original &amp; working files ({working.length})</summary>
          {working.map((w) => (
            <div key={w.path} className="filters">
              <button className="link" onClick={() => preview(w)}>
                {leaf(w.path)}
              </button>
              <small>{size(w.size)}</small>
            </div>
          ))}
        </details>
      )}
    </>
  );
}
