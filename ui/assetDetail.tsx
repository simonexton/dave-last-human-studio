import { rememberModel } from "./modelThumb";
import { useState, useRef, useEffect, ReactNode } from "react";
import { Pencil, Columns2, Check, Download, Box } from "lucide-react";
import { Row, Media, blank, related, request } from "./model";
import {
  descriptionOf,
  filesFor,
  isPicture,
  progress,
  categoryOf,
  nameOf,
  modelPath,
} from "./catalog.mjs";
import { Props, Cover, images, mediaUrl, FileCheck } from "./assetTools";
import { Viewer, Compare, Artwork, zip, filename } from "./artwork";
import { Reader, Modal } from "./parts";

function ReviewForm({
  r,
  commit,
  result,
  close,
}: Props & { r: Row; result: string; close: () => void }) {
  const [version, set] = useState(
      String(nameOf(r) + (r.stage ? " · " + r.stage : "")),
    ),
    [notes, type] = useState(""),
    [shots, pick] = useState<string[]>([]),
    [err, error] = useState(""),
    [busy, wait] = useState(false);
  return (
    <Modal close={close}>
      <div className="stack">
        <h2>
          {result === "Approved" ? "Approve appearance" : "Needs changes"} ·{" "}
          {nameOf(r)}
        </h2>
        <p>
          Simon’s review applies to the appearance of this version only. Game
          progress and creative decisions stay unchanged.
        </p>
        <label>
          Variant or version
          <input value={version} onChange={(e) => set(e.target.value)} />
        </label>
        <label>
          Review notes
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => type(e.target.value)}
          />
        </label>
        {images(r)
          .filter((f) => f.role === "Screenshot")
          .map((f) => (
            <label key={f.path}>
              <input
                type="checkbox"
                onChange={(e) =>
                  pick(
                    e.target.checked
                      ? [...shots, f.path]
                      : shots.filter((x) => x !== f.path),
                  )
                }
              />{" "}
              {filename(f)}
            </label>
          ))}
        {err && <p role="alert">{err}</p>}
        <button
          disabled={busy}
          className="primary"
          onClick={async () => {
            wait(true);
            try {
              await commit([r], {
                review: { result, version, notes, screenshots: shots },
              });
              close();
            } catch (e) {
              error(String(e));
              wait(false);
            }
          }}
        >
          {result === "Approved" ? "Confirm approval" : "Record changes"}
        </button>
        <button className="link" onClick={close}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
export function AssetDetail({
  r,
  refs,
  sources,
  library,
  ...props
}: Props & {
  r: Row;
  refs: (ids: string[]) => ReactNode;
  sources: string[];
  library: () => void;
}) {
  const { rows, catalog, commit, edit, open } = props;
  const [model, preview] = useState<Media>();
  const [view, show] = useState<Media>(),
    [compare, split] = useState(false),
    [review, ask] = useState(""),
    [msg, notice] = useState("");
  const list = images(r).filter(
      (f) => catalog?.files[f.path]?.status === "Available",
    ),
    info = catalog?.assets[r.id],
    states = progress(r, info),
    plan = states.includes("Planning list"),
    category = categoryOf(r);
  const siblings = rows.filter(
    (b) =>
      b.id !== r.id &&
      b.kind === "asset" &&
      !b.archived &&
      r.variantGroup &&
      r.variantGroup === b.variantGroup,
  );
  const items = [r, ...siblings].flatMap((b) =>
    [
      ...images(b).filter(
        (f) => catalog?.files[f.path]?.status === "Available",
      ),
      ...filesFor(b)
        .filter((f) => catalog?.files[f.path]?.preview)
        .map((f) => ({ ...f, role: "Model preview" })),
    ].map((f: Media) => ({ r: b, f })),
  );
  const relatedRows = rows.filter((b) => related(r, b)),
    task = relatedRows.find(
      (b) => b.kind === "task" && b.source === "Simon — Asset review",
    );
  const files: Media[] = filesFor(r);
  const models = files.filter(
    (f) => modelPath.test(f.path) && f.role !== "Animation",
  );
  const cached = models.find((f) => catalog?.files[f.path]?.preview);
  const productions = files.filter((f) => !isPicture(f));
  const support = productions.filter(
    (f) =>
      f.role === "Texture" ||
      (/\.(tres|mtl|bin|res|import)$/i.test(f.path) && f.role !== "Animation"),
  );
  const primary = [
    ...models,
    ...productions.filter((f) => !models.includes(f) && !support.includes(f)),
  ];
  const fileRow = (f: Media) => {
    const m = catalog?.files[f.path];
    return (
      <details key={f.path}>
        <summary>
          <Box className="inline mr-2" />
          {filename(f)} · {f.role} <small>{m?.status || "Unchecked"}</small>
        </summary>
        <p>{f.path}</p>
        {m?.size !== undefined && (
          <div className="filters">
            <small>
              {(m.size / 1024 / 1024).toFixed(2)} MB ·{" "}
              {new Date(m.modified).toLocaleString("en-GB")}
            </small>

            <a className="link" download href={mediaUrl(r, f, "download")}>
              <Download />
              Download file
            </a>
            <button
              className="link"
              onClick={(e) => {
                const b = e.currentTarget;
                navigator.clipboard
                  .writeText(f.path)
                  .then(() => (b.innerText = "Location copied"))
                  .catch(() => prompt("Copy location", f.path));
              }}
            >
              Copy file location
            </button>
            <button
              className="link"
              onClick={() =>
                request("folder", { id: r.id, p: f.path }).catch((e) =>
                  alert(String(e)),
                )
              }
            >
              Open containing folder
            </button>
          </div>
        )}
      </details>
    );
  };
  const visual = !["Audio", "Animations"].includes(category);
  const three =
    visual &&
    !["Ground & materials", "User interface", "Visual effects"].includes(
      category,
    ) &&
    (!/plate-|visitor|valley-plan|tree-concepts|furniture-study|sky|flower-|grass-meadow|tree-birch/.test(
      r.id,
    ) ||
      models.length > 0);
  const last = r.appearanceReviews?.at(-1);
  const approved =
    (last?.result === "Approved" || (!last && r.visuallyApproved)) &&
    !(info?.changed ?? r.modelChanged) &&
    !info?.unverified;
  function evidence(files: Media[]) {
    if (!files.length) return "";
    return files.some((f) => catalog?.files[f.path]?.status === "Available")
      ? "Completed"
      : "Needs checking";
  }
  const refsOnly = images(r).filter((f) => f.role === "Reference");
  const steps = [
    [
      visual ? "Concept created" : "Creative brief",
      r.conceptReady ||
      evidence(refsOnly) === "Completed" ||
      r.decision === "approved" ||
      (!visual && r.body)
        ? "Completed"
        : "",
    ],
    [
      "Reference images ready",
      visual || refsOnly.length ? evidence(refsOnly) : "Not applicable",
    ],
    [
      three
        ? "3D model created"
        : category === "Audio"
          ? "Audio ready"
          : category === "Animations"
            ? "Animations ready"
            : "Production file ready",
      three
        ? evidence(models)
        : category === "Audio"
          ? evidence(productions.filter((f) => f.role === "Audio"))
          : category === "Animations"
            ? evidence(productions.filter((f) => f.role === "Animation"))
            : productions.length
              ? evidence(productions)
              : "Not applicable",
    ],
    [
      "Added to Godot",
      r.inEngine
        ? "Completed"
        : /asset-(plate-|visitor|valley-plan|tree-concepts|furniture-study|ui-|tree-birch)/.test(
              r.id,
            )
          ? "Not applicable"
          : "",
    ],
    [
      category === "Audio" ? "Sound approved" : "Visually approved",
      states.includes("Approved")
        ? "Completed"
        : states.includes("Awaiting review")
          ? "Current"
          : "",
    ],
  ];
  const current =
    states.includes("Approved") || steps.some(([, s]) => s === "Current")
      ? -1
      : steps.findIndex(([, s]) => !s);
  const summary = descriptionOf(r);
  const original = r.source;
  const possible = rows.filter(
    (b) =>
      b.kind === "asset" &&
      !b.archived &&
      !progress(b).includes("Planning list") &&
      (related(r, b) ||
        nameOf(b)
          .toLowerCase()
          .split(/\W+/)
          .some(
            (x: string) => x.length > 3 && nameOf(r).toLowerCase().includes(x),
          )),
  );
  async function act(changes: Row[], message: string) {
    try {
      await commit(changes);
      notice(message);
    } catch (e) {
      notice(String(e));
    }
  }
  return (
    <div className="stack assetDetail">
      <section className="assetHead">
        <button
          onClick={() =>
            list.length
              ? show(list[0])
              : cached
                ? preview(cached)
                : document.getElementById("references")?.scrollIntoView()
          }
        >
          <Cover r={r} catalog={catalog} />
        </button>
        <div className="stack">
          <div className="flex gap-2 flex-wrap items-center">
            <span className="eyebrow">{category}</span>
            {states.slice(plan ? 0 : 1).map((s) => (
              <span key={s} className="badge" data-state={s}>
                {s}
              </span>
            ))}
            {r.archived && <b>Archived</b>}
          </div>
          <h1>{nameOf(r)}</h1>
          {summary && <Reader body={summary} open={open} sources={sources} />}
          {r.conflict && (
            <p className="warning">
              Needs your attention. Check this record against existing decisions
              in More options.
            </p>
          )}
          {(info?.changed ?? r.modelChanged) && (
            <p className="warning">
              Model content changed. The earlier approval remains in the review
              history. Review this version separately.
            </p>
          )}
          {info?.unverified && (
            <p className="warning">
              Cannot verify the reviewed model. Check files before relying on
              this approval.
            </p>
          )}
          {!!info?.missing.length && (
            <p className="warning">
              {info.missing.length} previously verified files are missing. Check
              production files and Technical details.
            </p>
          )}
          <div className="filters">
            {r.archived ? (
              <button
                className="primary"
                onClick={() =>
                  act([{ ...r, archived: false }], "Asset restored")
                }
              >
                Restore
              </button>
            ) : (
              <>
                <button className="primary" onClick={() => edit(r)}>
                  <Pencil />
                  Edit asset
                </button>
                {items.length > 1 && (
                  <button className="outlineBtn" onClick={() => split(true)}>
                    <Columns2 />
                    Compare images
                  </button>
                )}
                {!plan && (
                  <button
                    className="link"
                    onClick={() =>
                      document.getElementById("references")?.scrollIntoView()
                    }
                  >
                    Add image
                  </button>
                )}
              </>
            )}
            <button className="link" onClick={library}>
              Asset Library
            </button>
          </div>
          {msg && <p role="status">{msg}</p>}
        </div>
      </section>
      {plan && (
        <section className="stack">
          <h2>Planning list</h2>
          <p>
            These are things we previously discussed creating for the game. Some
            may still be useful, while others may no longer be needed.
          </p>
          <div className="filters">
            <button
              className="primary"
              onClick={() =>
                act([{ ...r, production: true }], "Added to production")
              }
            >
              Add to production
            </button>
            <button
              className="outlineBtn"
              onClick={() =>
                act([{ ...r, keptForLater: true }], "Kept on the planning list")
              }
            >
              {r.keptForLater ? "Kept for later" : "Keep for later"}
            </button>
            {original && sources.includes(original) && (
              <button className="link" onClick={() => open(original)}>
                View original notes
              </button>
            )}
          </div>
          {!!possible.length && (
            <>
              <b>Possible matches · check before adding</b>
              {refs(possible.map((b) => b.id))}
            </>
          )}
        </section>
      )}
      {!!siblings.length && (
        <section className="stack">
          <h2>{r.variantGroup} · related versions</h2>
          <div className="filters">
            {siblings.map((b) => (
              <button
                className="variantCard"
                key={b.id}
                onClick={() => open(b)}
              >
                <Cover r={b} catalog={catalog} />
                {nameOf(b)}
                {b.preferred ? " ★" : ""}
              </button>
            ))}
            <button
              className="link"
              onClick={() =>
                act(
                  [r, ...siblings].map((b) => ({
                    ...b,
                    preferred: b.id === r.id,
                  })),
                  "Preferred version saved",
                )
              }
            >
              {r.preferred ? "★ Preferred" : "Make preferred"}
            </button>
          </div>
        </section>
      )}
      {!plan && (
        <section className="stack">
          <h2>Progress and approval</h2>
          <div className="milestones">
            {steps.map(([title, s], i) => (
              <div key={title}>
                <small>
                  {s || (current === i ? "Current" : "Outstanding")}
                </small>
                <b>
                  {s === "Completed" && "✓ "}
                  {title}
                </b>
              </div>
            ))}
          </div>
          <div className="filters">
            {approved && <b className="chip">✓ Approved</b>}
            <button
              className={approved ? "link" : "primary"}
              disabled={!!info?.unverified}
              onClick={() => ask("Approved")}
            >
              <Check />
              {approved
                ? "Review again"
                : category === "Audio"
                  ? "Approve sound"
                  : "Approve appearance"}
            </button>
            <button className="outlineBtn" onClick={() => ask("Needs changes")}>
              Needs changes
            </button>
            {last?.result === "Needs changes" && (
              <button
                className="link"
                onClick={() =>
                  task
                    ? open(task)
                    : edit({
                        ...blank("task"),
                        title: "Review " + nameOf(r),
                        body: last.notes || "",
                        links: [r.id],
                        source: "Simon — Asset review",
                        workflow: "planned",
                      })
                }
              >
                {task ? "Open review task" : "Create review task"}
              </button>
            )}
          </div>
          {r.appearanceReviews
            ?.slice()
            .reverse()
            .map((x, i) => (
              <div key={i}>
                <b>
                  {x.result} · {x.version}
                </b>{" "}
                {x.reviewer}{" "}
                {x.date && new Date(x.date).toLocaleDateString("en-GB")}
                <p>{x.notes}</p>
                {x.screenshots?.map((p) => (
                  <button
                    className="chip"
                    key={p}
                    onClick={() => show(list.find((f) => f.path === p))}
                  >
                    {p.split("/").pop()}
                  </button>
                ))}
              </div>
            ))}
        </section>
      )}
      <Artwork {...props} r={r} shot={false} view={show} />
      {!!productions.length && (
        <section className="stack">
          <h2>3D models and production files</h2>
          {models
            .filter(
              (f) =>
                /\.glb$/i.test(f.path) &&
                (catalog?.files[f.path]?.size ?? Infinity) <= 64 * 1024 * 1024,
            )
            .map((f) => (
              <button
                key={f.path}
                className="outlineBtn self-start"
                onClick={() => preview(f)}
              >
                Preview 3D model · {filename(f)}
              </button>
            ))}
          {primary.map(fileRow)}
          {!!support.length && (
            <details>
              <summary>
                Textures and supporting files · {support.length}
              </summary>
              {support.map(fileRow)}
            </details>
          )}{" "}
        </section>
      )}
      <Artwork {...props} r={r} shot view={show} />
      {r.assetNotes && (
        <section>
          <h2>Notes</h2>
          <Reader body={r.assetNotes} sources={sources} open={open} />
        </section>
      )}
      {!!relatedRows.length && (
        <section className="stack">
          <h2>Related assets and records</h2>
          {refs(relatedRows.map((b) => b.id))}
        </section>
      )}
      <section className="stack">
        <div className="filters">
          {!!images(r).length && (
            <button
              className="outlineBtn"
              onClick={() =>
                zip(
                  r,
                  images(r).map((f) => f.path),
                ).catch((e) => alert(String(e)))
              }
            >
              Export artwork backup
            </button>
          )}
          <FileCheck {...props} />
          {!r.archived && (
            <button
              className="link"
              onClick={() =>
                act(
                  [{ ...r, archived: true }],
                  "Archived · originals preserved",
                )
              }
            >
              Archive
            </button>
          )}
        </div>
        <p>
          Artwork ZIP includes this asset’s indexed pictures and a hash
          manifest. Keep a separate full backup of Art for models and other
          originals.
        </p>
        <details>
          <summary>Technical details</summary>
          {original && sources.includes(original) && (
            <button className="link" onClick={() => open(original)}>
              View original notes
            </button>
          )}
          {files.map((f) => (
            <p key={f.path}>
              {f.path} · {catalog?.files[f.path]?.status || "Unchecked"}
            </p>
          ))}
          <pre>{JSON.stringify(r, null, 2)}</pre>
        </details>
      </section>
      {model && <Model r={r} file={model} close={() => preview(undefined)} />}
      {view && (
        <Viewer {...props} r={r} start={view} close={() => show(undefined)} />
      )}
      {compare && <Compare items={items} close={() => split(false)} />}
      {review && (
        <ReviewForm {...props} r={r} result={review} close={() => ask("")} />
      )}
    </div>
  );
}

export function Model({
  viewAngle,
  thumbKey,
  r,
  url,
  file,
  close,
}: {
  r?: Row;
  url?: string;
  viewAngle?: { current: [number, number, number] };
  thumbKey?: string;
  file: Media;
  close: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [msg, set] = useState("Loading model…"),
    [pose, change] = useState<[number, number, number]>(
      viewAngle?.current || [0, 0, 1],
    );
  const draw = useRef<((yaw: number, pitch: number, z: number) => void) | null>(
    null,
  );
  useEffect(() => {
    const canvas = ref.current!,
      controller = new AbortController();
    import("./glb.mjs")
      .then((m) =>
        m.loadModel(
          canvas,
          url || mediaUrl(r!, file, "download"),
          controller.signal,
        ),
      )
      .then((render) => {
        if (!controller.signal.aborted) {
          draw.current = render;
          if (thumbKey) {
            render(-18, 9, 1);
            rememberModel(thumbKey, canvas);
          }
          render(...pose);
          set("Static preview · drag to orbit or use the arrow keys.");
        }
      })
      .catch((e) => set(String(e)));
    return () => {
      controller.abort();
      canvas
        .getContext("webgl2")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext();
    };
  }, []);
  const [yaw, pitch, z] = pose;
  function move(a: number, b: number, c: number) {
    const next: [number, number, number] = [
      a,
      Math.max(-89, Math.min(89, b)),
      Math.max(0.25, Math.min(6, c)),
    ];
    if (viewAngle) viewAngle.current = next;
    change(next);
    draw.current?.(...next);
  }
  return (
    <Modal close={close}>
      <div className="viewer stack">
        <h2>{filename(file)}</h2>
        <p role="status">{msg}</p>
        <canvas
          tabIndex={0}
          aria-label="Model preview"
          ref={ref}
          style={{
            width: "100%",
            height: "56dvh",
            touchAction: "none",
            cursor: "grab",
          }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              move(yaw + e.movementX * 0.6, pitch + e.movementY * 0.6, z);
          }}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              move(
                yaw +
                  (e.key === "ArrowRight"
                    ? 10
                    : e.key === "ArrowLeft"
                      ? -10
                      : 0),
                pitch +
                  (e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0),
                z,
              );
            }
          }}
        />
        <div className="filters">
          <button
            className="outlineBtn"
            onClick={() => move(yaw, pitch, z * 1.25)}
          >
            Zoom in
          </button>
          <button
            className="outlineBtn"
            onClick={() => move(yaw, pitch, z / 1.25)}
          >
            Zoom out
          </button>
          <button className="link" onClick={() => move(0, 0, 1)}>
            Reset camera
          </button>
          {url && (
            <a className="outlineBtn" download href={url}>
              Download original
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
