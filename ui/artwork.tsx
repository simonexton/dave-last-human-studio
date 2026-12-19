import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, Download, ZoomIn, ZoomOut } from "lucide-react";
import { Media, Row } from "./model";
import { Props, images, mediaUrl, Drop, encode } from "./assetTools";
import { nameOf } from "./catalog.mjs";
import { Modal } from "./parts";
export const filename = (f: Media) => f.original || f.path.split("/").pop()!;
export function friendly(name: string) {
  const plain = name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  const directions = plain.match(/\b(front|back|rear|left|right)\b/gi);
  return directions?.length === 1
    ? directions[0][0].toUpperCase() + directions[0].slice(1).toLowerCase()
    : plain.replace(/^./, (c) => c.toUpperCase());
}
const types = [
  "Main concept",
  "Front",
  "Back",
  "Rear",
  "Left",
  "Right",
  "Top",
  "Three-quarter",
  "Detail",
  "Colour reference",
  "Alternative concept",
  "Other",
];
type Item = { url?: string; r?: Row; f: Media };
export function Compare({
  items,
  close,
}: {
  items: Item[];
  close: () => void;
}) {
  const [sides, set] = useState([
      0,
      Math.max(
        1,
        items.findIndex(({ f }, i) => i > 0 && f.role === "Model preview"),
      ),
    ]),
    [fit, toggle] = useState(true);
  return (
    <Modal close={close}>
      <div className="stack viewer">
        <h2>Compare images</h2>
        <div className="flex flex-wrap gap-3">
          <button
            className="outlineBtn"
            onClick={() => set([...sides].reverse())}
          >
            Swap sides
          </button>
          <button className="outlineBtn" onClick={() => toggle(!fit)}>
            {fit ? "Actual size" : "Fit to screen"}
          </button>
          {items.length > 2 && (
            <button
              className="outlineBtn"
              onClick={() =>
                set(
                  sides.length === 3
                    ? sides.slice(0, 2)
                    : [...sides, items.findIndex((_, i) => !sides.includes(i))],
                )
              }
            >
              {sides.length === 3 ? "Two images" : "Three images"}
            </button>
          )}
        </div>
        <div className="comparison">
          {sides.map((idx, i) => {
            const { r, f } = items[idx];
            return (
              <div className="min-w-0" key={i}>
                <label>
                  Image {i + 1}
                  <select
                    value={idx}
                    onChange={(e) =>
                      set(
                        sides.map((n, j) =>
                          i === j ? Number(e.target.value) : n,
                        ),
                      )
                    }
                  >
                    {items.map(({ r, f }, k) => (
                      <option value={k} key={k}>
                        {r ? nameOf(r) : "Art"} · {f.type || f.role} ·{" "}
                        {f.caption || filename(f)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className={"lightbox " + (fit ? "fit" : "actual")}>
                  <img
                    alt={filename(f)}
                    src={
                      items[idx].url ||
                      mediaUrl(
                        r!,
                        f,
                        f.role === "Model preview" ? "model" : "full",
                      )
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
        <button className="link" onClick={close}>
          Close comparison
        </button>
      </div>
    </Modal>
  );
}
export function Viewer({
  r,
  start,
  close,
  commit,
}: Props & { r: Row; start: Media; close: () => void }) {
  return (
    <ImageViewer
      source={images(r)}
      start={start}
      close={close}
      url={(f, mode) => mediaUrl(r, f, mode)}
      actions={(f, error) => (
        <button
          className="primary"
          disabled={r.cover === f.path}
          onClick={() =>
            commit([{ ...r, cover: f.path }]).catch((e) => error(String(e)))
          }
        >
          {r.cover === f.path ? "Cover image" : "Set as cover"}
        </button>
      )}
    />
  );
}
export function ImageViewer({
  source,
  start,
  close,
  url,
  actions,
}: {
  source: Media[];
  start: Media;
  close: () => void;
  url: (f: Media, mode: string) => string;
  actions: (f: Media, show: (s: string) => void) => React.ReactNode;
}) {
  const [list] = useState(() => source),
    [idx, set] = useState(() => list.findIndex((f) => f.path === start.path)),
    [zoom, scale] = useState(1),
    [err, error] = useState("");
  const f = list[idx];
  function move(by: number) {
    set((i) => (i + by + list.length) % list.length);
    scale(1);
    error("");
  }
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  return (
    <Modal close={close}>
      <div className="stack viewer">
        <h2 className="pr-9">
          {f.caption || filename(f)} · {idx + 1} / {list.length}
        </h2>
        <div className="lightbox">
          <img
            style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
            alt={filename(f)}
            onError={() =>
              error("Image unavailable. Check files and reconnect Art or Game.")
            }
            src={url(f, "full")}
          />
        </div>
        <div className="filters">
          <button
            className="outlineBtn"
            aria-label="Previous image"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="outlineBtn"
            aria-label="Next image"
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
          <button
            className="outlineBtn"
            aria-label="Zoom in"
            onClick={() => scale(Math.min(8, zoom + 0.5))}
          >
            <ZoomIn />
          </button>
          <button
            className="outlineBtn"
            aria-label="Zoom out"
            onClick={() => scale(Math.max(0.5, zoom - 0.5))}
          >
            <ZoomOut />
          </button>
          <button className="link" onClick={() => scale(1)}>
            Fit to screen
          </button>
          <a className="outlineBtn" href={url(f, "download")} download>
            Download original
          </a>
          {actions(f, error)}
        </div>
        {err && <p role="alert">{err}</p>}
      </div>
    </Modal>
  );
}
function Metadata({
  f,
  save,
}: {
  f: Media;
  save: (next: Media) => Promise<void>;
}) {
  const [next, set] = useState(f);
  const shot = f.role === "Screenshot";
  return (
    <details>
      <summary>Edit image details</summary>
      {(
        [
          "caption",
          "source",
          ...(shot
            ? ["lighting", "stage", "reviewNotes", "captured"]
            : ["type"]),
        ] as (keyof Media)[]
      ).map((k) => {
        const options =
          k === "lighting"
            ? ["Morning", "Afternoon", "Sunset", "Night", "Other"]
            : k === "type"
              ? types
              : null;
        return (
          <label key={k} className="block my-2">
            {
              (
                {
                  caption: "Caption",
                  source: "Source",
                  lighting: "Lighting",
                  stage: "Development stage",
                  reviewNotes: "Review notes",
                  captured: "Capture date",
                  type: "Reference type",
                } as Record<string, string>
              )[k]
            }
            {options ? (
              <select
                value={next[k] || ""}
                onChange={(e) => set({ ...next, [k]: e.target.value })}
              >
                <option value="">Optional</option>
                {options.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            ) : (
              <input
                type={k === "captured" ? "date" : "text"}
                value={next[k] || ""}
                onChange={(e) => set({ ...next, [k]: e.target.value })}
              />
            )}
          </label>
        );
      })}
      <button className="outlineBtn" onClick={() => save(next)}>
        Save details
      </button>
    </details>
  );
}
export async function zip(r: Row, paths: string[]) {
  const response = await fetch("/api/artwork", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Studio": "local" },
    body: JSON.stringify({ id: r.id, paths }),
  });
  if (!response.ok) throw Error(await response.text());
  const a = document.createElement("a");
  a.download = nameOf(r) + " artwork.zip";
  a.href = URL.createObjectURL(await response.blob());
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
export function Artwork({
  r,
  shot,
  view,
  commit,
  catalog,
}: Props & { r: Row; shot: boolean; view: (f: Media) => void }) {
  const [files, choose] = useState<File[]>([]),
    [selected, pick] = useState<string[]>([]),
    [notice, show] = useState(""),
    [busy, wait] = useState(false);
  const kind = shot ? "Screenshot" : "Reference";
  const list = images(r).filter((f) => (f.role === "Screenshot") === shot);
  async function run(call: () => Promise<void>, success: string) {
    if (busy) return;
    wait(true);
    show("");
    try {
      await call();
      show(success);
    } catch (e) {
      show(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <section className="stack" id={shot ? "screenshots" : "references"}>
      <div className="filters">
        <h2>{shot ? "In-game screenshots" : "Reference artwork"}</h2>
        {!shot && !!selected.length && (
          <button
            className="outlineBtn"
            onClick={() => run(() => zip(r, selected), "Reference ZIP ready")}
          >
            Download selected ZIP · {selected.length}
          </button>
        )}
      </div>
      {!list.length && (
        <p>
          {shot
            ? "Save an F5 screenshot here to compare it with your artwork."
            : "No artwork yet. Add your original concepts or a model preview."}
        </p>
      )}
      <div className="imageGrid">
        {list.map((f) => (
          <div key={f.path}>
            <button
              className="assetCover"
              onClick={() => view(f)}
              aria-label={"View " + filename(f)}
            >
              <img
                loading="lazy"
                alt={filename(f)}
                onError={(e) => {
                  e.currentTarget.hidden = true;
                  e.currentTarget.nextElementSibling?.removeAttribute("hidden");
                }}
                src={mediaUrl(r, f, "thumb", catalog)}
              />
              <span hidden>Image unavailable</span>
            </button>
            <b>{f.caption || f.type || friendly(filename(f))}</b>
            <small className="block">
              {filename(f)}{" "}
              {f.uploaded &&
                "· Uploaded " +
                  new Date(f.uploaded).toLocaleDateString("en-GB")}
            </small>
            {!shot && (
              <label>
                <input
                  type="checkbox"
                  checked={selected.includes(f.path)}
                  onChange={(e) =>
                    pick(
                      e.target.checked
                        ? [...selected, f.path]
                        : selected.filter((p) => p !== f.path),
                    )
                  }
                />{" "}
                Select for Tripo
              </label>
            )}
            <details className="imageMore">
              <summary aria-label="Image options">•••</summary>
              <a className="link" download href={mediaUrl(r, f, "download")}>
                <Download />
                {shot ? "Download original" : "Download reference"}
              </a>
              <button
                className="link"
                disabled={r.cover === f.path}
                onClick={() =>
                  run(() => commit([{ ...r, cover: f.path }]), "Cover updated")
                }
              >
                {r.cover === f.path ? "Cover image" : "Set as cover"}
              </button>
              <Metadata
                f={f}
                save={(next) =>
                  run(
                    () =>
                      commit([
                        {
                          ...r,
                          media: [
                            ...(r.media?.filter((x) => x.path !== f.path) ||
                              []),
                            next,
                          ],
                        },
                      ]),
                    "Image details saved",
                  )
                }
              />
              <button
                className="link text-sm"
                onClick={() => {
                  if (
                    confirm(
                      "Remove this association? The original file stays on disk.",
                    )
                  )
                    run(async () => {
                      await commit([
                        {
                          ...r,
                          media: (r.media || []).filter(
                            (x) => x.path !== f.path,
                          ),
                          unlinked: [...(r.unlinked || []), f.path],
                          cover: r.cover === f.path ? "" : r.cover,
                        },
                      ]);
                      pick(selected.filter((p) => p !== f.path));
                    }, "Image unlinked. Original kept.");
                }}
              >
                Remove from this asset
              </button>
            </details>
          </div>
        ))}
      </div>
      <Drop
        files={files}
        set={choose}
        kind={kind}
        where={catalog?.destinations[r.id]}
      />
      {!!files.length && (
        <button
          className="primary self-start"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await commit([r], { uploads: await encode(files, kind) });
              choose([]);
            }, "Images added")
          }
        >
          {busy ? "Saving…" : shot ? "Upload screenshots" : "Upload references"}
        </button>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
