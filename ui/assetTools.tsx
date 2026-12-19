import { useState } from "react";
import {
  PawPrint,
  Trees,
  House,
  Armchair,
  Wrench,
  Bike,
  Layers,
  Mountain,
  Lamp,
  Apple,
  Hand,
  Clapperboard,
  Monitor,
  Sparkles,
  Music,
  Boxes,
  ImagePlus,
  X,
} from "lucide-react";
import { Row, Media, request } from "./model";
import {
  categories,
  categoryOf,
  filesFor,
  pictures,
  nameOf,
  progress,
} from "./catalog.mjs";
export type Catalog = {
  files: Record<
    string,
    {
      preview?: boolean;
      size: number;
      modified: string;
      key: string;
      status: string;
    }
  >;
  assets: Record<
    string,
    { missing: string[]; changed?: boolean; unverified?: boolean }
  >;
  destinations: Record<string, string>;
};
export type Props = {
  rows: Row[];
  open: (r: Row | string) => void;
  edit: (r: Row) => void;
  catalog?: Catalog;
  check: (c: Catalog) => void;
  commit: (rows: Row[], options?: object, action?: string) => Promise<void>;
};
export const images = (r: Row): Media[] => pictures(r);
export const choices = (rows: Row[]) =>
  [
    ...new Set([
      ...categories,
      ...rows.filter((r) => r.kind === "asset").map(categoryOf),
    ]),
  ] as string[];
export function Icon({ category }: { category: string }) {
  const I =
    [
      PawPrint,
      Trees,
      House,
      Armchair,
      Wrench,
      Bike,
      Layers,
      Mountain,
      Lamp,
      Apple,
      Hand,
      Clapperboard,
      Monitor,
      Sparkles,
      Music,
    ][categories.indexOf(category)] || Boxes;
  return <I />;
}
export const mediaUrl = (r: Row, f: Media, mode = "thumb", c?: Catalog) =>
  "/api/media?" +
  new URLSearchParams({
    id: r.id,
    p: f.path,
    mode,
    v: c?.files[f.path]?.key || "",
  });
export function Cover({ r, catalog }: { r: Row; catalog?: Catalog }) {
  const [bad, fail] = useState<string[]>([]);
  const f = images(r).find(
    (x) =>
      !bad.includes(mediaUrl(r, x, "thumb", catalog)) &&
      catalog?.files[x.path]?.status === "Available",
  );
  const model: Media | undefined = filesFor(r).find(
    (x) => catalog?.files[x.path]?.preview && !bad.includes(x.path),
  );
  return (
    <span className="assetCover">
      {!catalog ? (
        <span>Checking cover…</span>
      ) : f ? (
        <img
          loading="lazy"
          alt={f.caption || nameOf(r)}
          src={mediaUrl(r, f, "thumb", catalog)}
          onError={() => fail([...bad, mediaUrl(r, f, "thumb", catalog)])}
        />
      ) : model ? (
        <img
          alt={nameOf(r) + " model"}
          loading="lazy"
          src={mediaUrl(r, model, "model", catalog)}
          onError={() => fail([...bad, model.path])}
        />
      ) : (
        <span>
          <Icon category={categoryOf(r)} />
          {progress(r).includes("Planning list")
            ? "Planning list"
            : "Add image"}
        </span>
      )}
    </span>
  );
}
export function Drop({
  files,
  set,
  kind = "Reference",
  where,
}: {
  files: File[];
  set: (files: File[]) => void;
  kind?: string;
  where?: string;
}) {
  return (
    <div>
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          set([...files, ...e.dataTransfer.files]);
        }}
      >
        <ImagePlus />
        Drop your {kind === "Reference"
          ? "reference images"
          : "screenshots"}{" "}
        here, or choose files.
        <input
          aria-label={kind + " images"}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp"
          onChange={(e) => {
            set([...files, ...Array.from(e.target.files || [])]);
            e.target.value = "";
          }}
        />
      </label>
      <small>
        Originals go to {where || "Art/Studio Uploads · by category and asset"}{" "}
        / {kind === "Reference" ? "References" : "Screenshots"} · 24 MB per
        image, 60 MB per batch
      </small>
      {files.map((f, i) => (
        <button
          key={i}
          className="chip"
          onClick={() => set(files.filter((_, n) => i !== n))}
        >
          {f.name} <X />
        </button>
      ))}
    </div>
  );
}
export async function encode(files: File[], role = "Reference") {
  if (
    files.length > 30 ||
    files.some((f) => f.size > 24 * 1024 * 1024) ||
    files.reduce((s, f) => s + f.size, 0) > 60 * 1024 * 1024
  )
    throw Error("Use up to 30 images, 24 MB each and 60 MB in total.");
  return Promise.all(
    files.map(
      (f) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              name: f.name,
              role,
              data: String(reader.result).split(",")[1],
            });
          reader.onerror = () => reject(Error("Could not read " + f.name));
          reader.readAsDataURL(f);
        }),
    ),
  );
}
export function AssetInputs({
  r,
  rows,
  update,
  files,
  set,
  where,
}: {
  r: Row;
  rows: Row[];
  update: (k: string, v: unknown) => void;
  files: File[];
  set: (f: File[]) => void;
  where?: string;
}) {
  return (
    <>
      <div className="grid sm:grid-cols-2 gap-3">
        <label>
          Category
          <select
            aria-label="Asset category"
            value={categoryOf(r)}
            onChange={(e) => {
              const v = e.target.value || prompt("New category")?.trim();
              if (v) update("assetCategory", v);
            }}
          >
            {choices([...rows, r]).map((c) => (
              <option key={c}>{c}</option>
            ))}
            <option value="">+ New category…</option>
          </select>
        </label>
        <label>
          Tags
          <input
            placeholder="Separate with commas"
            value={r.tags?.join(",") || ""}
            onChange={(e) => update("tags", e.target.value.split(","))}
          />
        </label>
      </div>
      <Drop files={files} set={set} where={where} />
      {images(r).length > 0 && (
        <label>
          Cover image
          <select
            value={r.cover || ""}
            onChange={(e) => update("cover", e.target.value)}
          >
            <option value="">Automatic</option>
            {images(r).map((f) => (
              <option key={f.path} value={f.path}>
                {f.caption || f.original || f.path.split("/").pop()}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Notes
        <textarea
          rows={2}
          value={r.assetNotes || ""}
          onChange={(e) => update("assetNotes", e.target.value)}
        />
      </label>
    </>
  );
}
export function FileCheck({ check, commit, rows }: Props) {
  const [message, set] = useState("");
  async function run() {
    set("Checking files…");
    try {
      const next: Catalog = await request("catalog?force=1");
      check(next);
      const updates = rows
        .filter((r) => r.kind === "asset")
        .flatMap((r) => {
          const info = next.assets[r.id];
          if (!info) return [];
          const verified = filesFor(r).some(
            (f) =>
              next.files[f.path]?.status === "Available" &&
              !r.verifiedPaths?.includes(f.path),
          );
          const changed = info.changed ?? r.modelChanged;
          return verified ||
            changed !== r.modelChanged ||
            JSON.stringify(info.missing) !==
              JSON.stringify(r.missingFiles || [])
            ? [{ ...r, modelChanged: changed, missingFiles: info.missing }]
            : [];
        });
      if (updates.length) await commit(updates);
      const issues = Object.values(next.files).filter(
        (f) => f.status !== "Available",
      );
      set(
        issues.length
          ? issues.length +
              " files need checking · " +
              [...new Set(issues.map((f) => f.status))].join(", ")
          : "Files checked successfully.",
      );
    } catch (e) {
      set(String(e));
    }
  }
  return (
    <>
      <button
        className="link"
        disabled={message === "Checking files…"}
        onClick={run}
      >
        Check files
      </button>
      {message && <small role="status">{message}</small>}
    </>
  );
}
