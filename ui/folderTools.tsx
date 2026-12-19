import { UseGuide } from "./artGuide";
import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { Folder, Box, FileText, ImageOff } from "lucide-react";
import { request, blank, Row } from "./model";
import { Modal } from "./parts";
import { Props, choices } from "./assetTools";
import { nameOf, role, imagePath, modelPath, categories } from "./catalog.mjs";

export type Entry = {
  path: string;
  kind: string;
  key: string;
  size: number;
  added: number;
  preview?: boolean;
  package?: boolean;
  linkable: boolean;
};
export const leaf = (p: string) => p.split("/").pop()!;
export const parent = (p: string) => p.slice(0, p.lastIndexOf("/"));
export const folder = (v: Entry) => v.kind === "Folder";
export const picture = (v: Entry) => !folder(v) && imagePath.test(v.path);
export const technical = (v: Entry) =>
  ["Texture", "Supporting file"].includes(v.kind);
export const artUrl = (p: string, mode = "thumb") =>
  "/api/art/file?mode=" + mode + "&path=" + encodeURIComponent(p);
export const codex = (p: string) => leaf(p).toLowerCase() === "codex.md";
export function Thumb({ v, cover }: { v: Entry; cover?: Entry }) {
  const photo = folder(v) ? cover : picture(v) || v.preview ? v : undefined;
  const [failed, set] = useState("");
  const Icon = folder(v)
    ? Folder
    : picture(v)
      ? ImageOff
      : modelPath.test(v.path)
        ? Box
        : FileText;
  return (
    <span className="assetCover">
      {photo && failed !== photo.key ? (
        <img
          loading="lazy"
          alt={leaf(photo.path)}
          src={artUrl(photo.path) + "&v=" + photo.key}
          onError={() => set(photo.key)}
        />
      ) : (
        <span>
          <Icon />
          {!folder(v) &&
            (picture(v)
              ? "Preview unavailable"
              : leaf(v.path).split(".").pop()?.toUpperCase())}
        </span>
      )}
    </span>
  );
}
export function Locations({
  path,
  dir = false,
  show,
}: {
  path: string;
  dir?: boolean;
  show: (s: string) => void;
}) {
  async function act(open: boolean) {
    try {
      const data = await request("art/path", {
        path: open && !dir ? parent(path) : path,
        folder: dir || open,
        open,
      });
      if (!open) {
        await navigator.clipboard.writeText(data.path);
        show("Path copied.");
      }
    } catch (e) {
      show(String(e));
    }
  }
  return (
    <>
      <button className="link" onClick={() => act(false)}>
        Copy {dir ? "folder" : "file"} path
      </button>
      <button className="link" onClick={() => act(true)}>
        {dir ? "Open in Explorer" : "Open containing folder"}
      </button>
    </>
  );
}
export async function copyInstructions(
  path: string,
  show: (s: string) => void,
  original = false,
) {
  try {
    const { text } = await request(artUrl(path, "text").slice(5));
    const folder = original
      ? ""
      : (await request("art/path", { path: parent(path), folder: true })).path;
    await navigator.clipboard.writeText(
      original
        ? text
        : "The artwork package is located at\n\n" +
            folder +
            "\n\nReview the following production instructions and the associated reference artwork.\n\n" +
            text,
    );
    show(
      original
        ? "Original Markdown copied."
        : "Instructions copied. Paste them into Game Codex.",
    );
  } catch (e) {
    show(String(e));
  }
}
export function DocumentView({ v, close }: { v: Entry; close: () => void }) {
  const [body, set] = useState<string>(),
    [message, show] = useState("");
  const pdf = /\.pdf$/i.test(v.path);
  useEffect(() => {
    if (!pdf)
      request(artUrl(v.path, "text").slice(5))
        .then((r) => set(r.text))
        .catch(() =>
          show("Preview unavailable. Download the original to read it."),
        );
  }, [v.path]);
  return (
    <Modal close={close}>
      <div className="stack artDoc">
        <h2>{leaf(v.path)}</h2>
        {codex(v.path) && (
          <div className="filters">
            <button
              className="primary"
              disabled={body === undefined}
              onClick={() => copyInstructions(v.path, show)}
            >
              Copy instructions for Codex
            </button>
            <button
              className="link"
              disabled={body === undefined}
              onClick={() => copyInstructions(v.path, show, true)}
            >
              Copy original Markdown
            </button>
          </div>
        )}
        {body && leaf(v.path).toLowerCase() === "artwork_guide.md" && (
          <UseGuide body={body} />
        )}
        {message && <b role="status">{message}</b>}
        {pdf ? (
          <p>Download this PDF to read it locally.</p>
        ) : (
          body !== undefined && (
            <div className="prose">
              {/\.txt$/i.test(v.path) ? (
                <pre>{body}</pre>
              ) : (
                <Markdown
                  remarkPlugins={[gfm]}
                  skipHtml
                  components={{
                    img: ({ alt }) => <span>{alt}</span>,
                    a: ({ children }) => <span>{children}</span>,
                  }}
                >
                  {body}
                </Markdown>
              )}
            </div>
          )
        )}
        <div className="filters">
          <a className="outlineBtn" download href={artUrl(v.path, "download")}>
            Download original
          </a>
          <Locations path={v.path} show={show} />
        </div>
      </div>
    </Modal>
  );
}
export function Help({ close }: { close: () => void }) {
  return (
    <Modal close={close}>
      <div className="stack">
        <h2>How it works</h2>
        <b>Adding artwork</b>
        <p>
          Choose Import ZIP or extract your ZIP into Art. New folders and images
          appear here automatically.
        </p>
        <b>Using artwork with Tripo</b>
        <p>
          Select reference images in a folder. Download an original or a ZIP,
          then choose your images in Tripo.
        </p>
        <b>Creating your model</b>
        <p>
          Save your Tripo or Blender model in that Art folder. Studio will show
          it here.
        </p>
        <b>Keeping track of development</b>
        <p>
          Art Folders shows what’s on your computer. Asset Library tracks what
          we’re creating for the game, including progress, integration and
          visual approvals. Codex can help maintain these records.
        </p>
      </div>
    </Modal>
  );
}
function suggestion(p: string) {
  const rules = [
    /characters|animals/i,
    /tree|vegetation/i,
    /building/i,
    /furniture|bench/i,
    /tools/i,
    /vehicle/i,
    /ground/i,
    /environment/i,
  ];
  return categories[rules.findIndex((re) => re.test(p))] || "Other";
}
export function Connect({
  files,
  initial,
  rows,
  commit,
  close,
  open,
}: Props & { files: Entry[]; initial: string; close: () => void }) {
  const assets = rows
    .filter((r) => r.kind === "asset")
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, " ");
  const names = [
    initial,
    ...files.map((v) =>
      leaf(v.path)
        .replace(/\.[^.]+$/, "")
        .replace(/[ _-](concept|reference|front|rear|back|left|right)$/i, ""),
    ),
  ].map(normalize);
  const matches = assets.filter((r) =>
    [nameOf(r), r.title].some((n) => names.includes(normalize(n))),
  );
  const suggestionId =
    matches.length === 1 && !matches[0].archived ? matches[0].id : "";
  const [name, set] = useState(initial),
    [category, change] = useState(suggestion(files[0].path)),
    [notes, write] = useState(""),
    [id, choose] = useState(suggestionId),
    [paths, pick] = useState(files.map((v) => v.path)),
    [preview, review] = useState(false),
    [error, report] = useState(""),
    [busy, wait] = useState(false);
  const target = assets.find((r) => r.id === id);
  const duplicate = assets.find((r) =>
    [nameOf(r), r.title].some((n) => normalize(n) === normalize(name)),
  );
  async function save() {
    wait(true);
    const r: Row = target || {
      ...blank("asset"),
      title: name.trim(),
      id: "asset-" + crypto.randomUUID(),
      assetCategory: category,
      assetNotes: notes,
    };
    const media = paths.map((path) => ({
      path,
      role:
        role(path) === "Texture" &&
        files.find((v) => v.path === path)?.kind === "Reference image"
          ? "Reference"
          : role(path),
    }));
    try {
      await commit(
        [
          {
            ...r,
            production: true,
            media: [...(r.media || []), ...media],
            unlinked: r.unlinked?.filter((p) => !paths.includes(p)),
          },
        ],
        {},
        "associate",
      );
      close();
      open(r.id);
    } catch (e) {
      report(String(e));
      wait(false);
    }
  }
  return (
    <Modal close={close}>
      <div className="stack">
        <h2>{preview ? "Preview changes" : "Add to Asset Library"}</h2>
        {!preview ? (
          <>
            {matches.length > 0 && (
              <p>
                Possible match ·{" "}
                {matches.map((r) => (
                  <button
                    className="link"
                    key={r.id}
                    onClick={() => {
                      close();
                      open(r);
                    }}
                  >
                    {nameOf(r)}
                  </button>
                ))}
              </p>
            )}
            <label>
              Choose an action
              <select
                value={id === "" ? "new" : "link"}
                onChange={(e) =>
                  choose(
                    e.target.value === "link" ? suggestionId || "choose" : "",
                  )
                }
              >
                <option value="new">Create new asset</option>
                <option value="link">Link to existing asset</option>
              </select>
            </label>
            {id ? (
              <label>
                Existing asset
                <select value={id} onChange={(e) => choose(e.target.value)}>
                  <option value="choose">Choose an asset</option>
                  {assets
                    .filter((r) => !r.archived)
                    .map((r) => (
                      <option value={r.id} key={r.id}>
                        {nameOf(r)}
                      </option>
                    ))}
                </select>
              </label>
            ) : (
              <>
                <label>
                  Asset name
                  <input value={name} onChange={(e) => set(e.target.value)} />
                </label>
                {duplicate && (
                  <p className="warning">
                    Already in the library.{" "}
                    <button
                      className="link"
                      onClick={() => {
                        close();
                        open(duplicate);
                      }}
                    >
                      View asset
                    </button>
                  </p>
                )}
                <label>
                  Category
                  <select
                    value={category}
                    onChange={(e) => change(e.target.value)}
                  >
                    {choices(rows).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Optional notes
                  <textarea
                    value={notes}
                    onChange={(e) => write(e.target.value)}
                  />
                </label>
              </>
            )}
            <b>Choose files</b>
          </>
        ) : (
          <>
            <b>
              {target ? "Link to " + nameOf(target) : name + " · " + category}
            </b>
            {!target && notes && <p>{notes}</p>}
            <p>
              These files will be linked in production. Originals stay in Art.
            </p>
          </>
        )}
        <div className="pickArt">
          {files
            .filter((v) => !preview || paths.includes(v.path))
            .map((v) => (
              <label key={v.path}>
                <Thumb v={v} />
                {!preview && (
                  <input
                    type="checkbox"
                    checked={paths.includes(v.path)}
                    onChange={(e) =>
                      pick(
                        e.target.checked
                          ? [...paths, v.path]
                          : paths.filter((p) => p !== v.path),
                      )
                    }
                  />
                )}{" "}
                {leaf(v.path)}
              </label>
            ))}
        </div>
        {error && <p role="alert">{error}</p>}
        {preview ? (
          <div className="filters">
            <button className="primary" disabled={busy} onClick={save}>
              {target ? "Link to existing asset" : "Create new asset"}
            </button>
            <button className="link" onClick={() => review(false)}>
              Edit selection
            </button>
          </div>
        ) : (
          <button
            className="primary"
            disabled={
              !paths.length ||
              (id ? !target || target.archived : !name.trim() || !!duplicate)
            }
            onClick={() => review(true)}
          >
            Preview changes
          </button>
        )}
      </div>
    </Modal>
  );
}
export async function selectionZip(paths: string[]) {
  const response = await fetch("/api/art/zip", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Studio": "local" },
    body: JSON.stringify({ paths }),
  });
  if (!response.ok) throw Error(await response.text());
  const a = document.createElement("a");
  a.download = leaf(parent(paths[0])) + ".zip";
  a.href = URL.createObjectURL(await response.blob());
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
