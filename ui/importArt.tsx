import { useState, useEffect, useRef } from "react";
import {
  Upload,
  Folder,
  FolderPlus,
  FileArchive,
  ChevronRight,
} from "lucide-react";
import { request } from "./model";
import { Modal } from "./parts";
import { Entry, leaf, folder, parent } from "./folderTools";
import { imagePath, modelPath } from "./catalog.mjs";
export type Mode = "zip" | "files" | "new" | "model" | "shots";
export function counts(files: string[]) {
  const groups = [
    files.filter((n) => imagePath.test(n)).length,
    files.filter((n) => modelPath.test(n)).length,
    files.filter((n) => /\.(md|markdown|txt|pdf)$/i.test(n)).length,
    files.filter((n) => /\.(bin|mtl)$/i.test(n)).length,
  ];
  return groups
    .map((n, i) =>
      n
        ? n +
          " " +
          ["image", "model", "document", "supporting file"][i] +
          (n === 1 ? "" : "s")
        : "",
    )
    .filter(Boolean)
    .join(" · ");
}
type Conflict = {
  existing?: boolean;
  error?: string;
  path: string;
  suggestion: string;
  folder?: boolean;
  identical?: boolean;
};
type Preview = { name: string; files: string[]; thumbs: string[] };
function transfer(id: string, file: File, progress: (s: string) => void) {
  return new Promise<Preview | { ok: true }>((ok, fail) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/art/transfer?id=" + id);
    x.setRequestHeader("X-Studio", "local");
    x.setRequestHeader("Content-Type", "application/octet-stream");
    x.upload.onprogress = (e) =>
      progress(
        "Uploading " +
          file.name +
          " · " +
          Math.round((e.loaded / file.size) * 100) +
          "%",
      );
    x.upload.onload = () => progress("Checking artwork…");
    x.onload = () =>
      x.status === 200
        ? ok(JSON.parse(x.responseText))
        : fail(Error(x.responseText));
    x.onerror = x.onabort = () => fail(Error("Upload interrupted. Try again."));
    x.send(file);
  });
}
export function ImportArt({
  mode,
  initial,
  items,
  current,
  close,
  done,
}: {
  mode: Mode;
  initial?: File;
  items: Entry[];
  current: string;
  close: () => void;
  done: (path: string, msg: string) => void;
}) {
  const zip = mode === "zip",
    create = mode === "new",
    model = mode === "model",
    shots = mode === "shots";
  const defaultSub = model ? "Source" : shots ? "Screenshots" : "";
  const existing =
    defaultSub &&
    items.find(
      (v) =>
        folder(v) &&
        parent(v.path) === current &&
        leaf(v.path).toLowerCase() === defaultSub.toLowerCase(),
    );
  const [dir, move] = useState(existing ? existing.path : current),
    [sub, rename] = useState(existing ? "" : defaultSub),
    [files, set] = useState<File[]>([]),
    [names, list] = useState<string[]>([]),
    [thumbs, art] = useState<string[]>([]),
    [title, label] = useState(""),
    [busy, progress] = useState(""),
    [error, report] = useState(""),
    [picker, browse] = useState(false),
    [conflict, warn] = useState<Partial<Conflict>>(),
    [id, session] = useState("");
  const [creating, createHere] = useState(false),
    [child, setChild] = useState("");
  const ticket = useRef(""),
    started = useRef(false);
  const last = localStorage.artDestination;
  async function addFolder() {
    progress("Creating folder…");
    report("");
    try {
      const result = await request("art/mkdir", { parent: dir, name: child });
      move(result.path);
      createHere(false);
      setChild("");
    } catch (e) {
      report(String(e));
    } finally {
      progress("");
    }
  }
  const target = [dir, sub].filter(Boolean).join("/");
  const selected = items.filter((v) => folder(v) && parent(v.path) === dir);
  const titleText = {
    zip: "Import artwork ZIP",
    files: "Upload files",
    model: "Add 3D model",
    shots: "Add screenshots",
    new: "Create folder",
  }[mode];
  function cancel() {
    if (ticket.current)
      request("art/cancel", { id: ticket.current }).catch(() => {});
    ticket.current = "";
  }
  useEffect(() => {
    if (initial && !started.current) {
      started.current = true;
      choose([initial]);
    }
    return cancel;
  }, []);
  useEffect(() => {
    warn(undefined);
    if (!zip || !id || !sub) return;
    let ignore = false;
    const t = setTimeout(
      () =>
        request("art/check", { id, parent: dir, name: sub })
          .then((c) => {
            if (!ignore) warn(c);
          })
          .catch((e) => {
            if (!ignore) warn({ error: String(e) });
          }),
      180,
    );
    return () => {
      ignore = true;
      clearTimeout(t);
    };
  }, [dir, sub, id]);
  async function begin(
    kind: string,
    entries: { name: string; size: number }[],
  ) {
    const result = await request("art/begin", { kind, files: entries });
    return (ticket.current = result.id);
  }
  async function choose(input: File[]) {
    if (!input.length || busy) return;
    cancel();
    session("");
    report("");
    list([]);
    art([]);
    set([]);
    try {
      if (zip) {
        if (input.length !== 1 || !input[0].name.toLowerCase().endsWith(".zip"))
          throw Error("Choose one artwork ZIP.");
        progress("Checking artwork…");
        const token = await begin("zip", [
          { name: input[0].name, size: input[0].size },
        ]);
        const data = await transfer(token, input[0], progress);
        if (!("name" in data)) throw Error("Choose a ZIP to preview.");
        if (
          dir !== "Art" &&
          leaf(dir).toLowerCase() === data.name.toLowerCase()
        )
          move(parent(dir));
        session(token);
        rename(data.name);
        list(data.files);
        art(data.thumbs);
      } else {
        if (model && (input.length !== 1 || !modelPath.test(input[0].name)))
          throw Error(
            "Choose one model. Use Upload files for a model with supporting files.",
          );
        if (shots && input.some((f) => !imagePath.test(f.name)))
          throw Error("Choose screenshot images.");
        label(input[0].name.replace(/\.[^.]+$/, ""));
        list(input.map((f) => f.webkitRelativePath || f.name));
      }
      set(input);
    } catch (e) {
      report(String(e));
      cancel();
    } finally {
      progress("");
    }
  }
  async function submit() {
    report("");
    progress("Preparing folders…");
    try {
      let result;
      if (create)
        result = await request("art/mkdir", { parent: dir, name: sub });
      else {
        let token = id;
        if (!zip) {
          const entries = files.map((file, i) => ({
            name: model
              ? title + file.name.slice(file.name.lastIndexOf("."))
              : names[i],
            size: file.size,
          }));
          if (model && /[\\/]/.test(title))
            throw Error("Choose a filename without a path.");
          token = await begin("files", entries);
          for (const f of files) await transfer(token, f, progress);
        }
        progress("Saving " + counts(names) + " and preparing previews…");
        result = await request("art/finish", {
          id: token,
          parent: dir,
          name: sub,
        });
      }
      ticket.current = "";
      localStorage.artDestination = result.path;
      done(
        result.path,
        create
          ? "Folder created."
          : zip
            ? leaf(result.path).replace(/_/g, " ") +
              " imported successfully. " +
              counts(names) +
              " added."
            : counts(names) + " uploaded successfully.",
      );
    } catch (e) {
      report(String(e));
      cancel();
      session("");
      if (zip) list([]);
    } finally {
      progress("");
    }
  }
  const accept = zip
    ? ".zip"
    : shots
      ? ".png,.jpg,.jpeg,.webp"
      : model
        ? ".glb,.gltf,.fbx,.obj,.blend"
        : ".png,.jpg,.jpeg,.webp,.glb,.gltf,.fbx,.blend,.obj,.mtl,.bin,.md,.markdown,.txt,.pdf";
  return (
    <Modal
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="stack importer">
        <h2>{titleText}</h2>
        {zip && (
          <p>
            Add your reference artwork, models and Codex instructions directly
            to your Art folders.
          </p>
        )}
        {!create && (
          <>
            <label
              className={"artDrop " + (names.length ? "mini" : "")}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                choose([...e.dataTransfer.files]);
              }}
            >
              {zip ? <FileArchive /> : <Upload />}
              {names.length
                ? files.length === 1
                  ? files[0].name
                  : files.length + " files selected"
                : zip
                  ? "Drop your ZIP here or choose a file."
                  : model
                    ? "Drop your model here or choose a file."
                    : "Drop files here or choose files."}
              <input
                type="file"
                disabled={!!busy}
                aria-label={titleText}
                accept={accept}
                multiple={!zip && !model}
                onChange={(e) => {
                  choose(Array.from(e.target.files || []));
                  e.target.value = "";
                }}
              />
            </label>
            {!names.length && mode === "files" && (
              <small>
                For models with nested textures or materials, import a ZIP to
                preserve their relative paths.
              </small>
            )}
            {!names.length && (
              <small>
                {zip
                  ? "ZIP up to 500 MiB · 1,000 entries · 2 GiB unpacked"
                  : "Up to 1 GiB per model · 2 GiB total"}{" "}
                · Images 24 MiB · Text 2 MiB · GLTF and MTL 64 MiB
              </small>
            )}
            {!!names.length && (
              <>
                <div className="previewStrip">
                  {thumbs.map((t, i) => (
                    <img src={t} alt="" key={i} />
                  ))}
                </div>
                <details>
                  <summary>{counts(names)}</summary>
                  <div className="nameList">
                    {names.map((n, i) => (
                      <div key={i}>{n}</div>
                    ))}
                  </div>
                </details>
                {model && (
                  <label>
                    Model filename <small>· keeps the original extension</small>
                    <input
                      value={title}
                      onChange={(e) => label(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
          </>
        )}
        {(create || !zip || !!names.length) && (
          <>
            <div className="destination">
              <div className="filters">
                <b>{create ? "Parent folder" : "Destination"}</b>
                {!create && (
                  <button
                    className="link"
                    onClick={() => {
                      browse(!picker);
                      createHere(false);
                    }}
                  >
                    {picker ? "Done" : "Choose folder"}
                  </button>
                )}
              </div>
              <div className="crumbs">
                {(create ? dir : target).split("/").map((s, i) => (
                  <span key={i}>
                    {!!i && <ChevronRight />}
                    {s}
                  </span>
                ))}
              </div>
              {picker && (
                <div className="pickDir">
                  <div className="filters">
                    {dir.split("/").map((s, i) => (
                      <button
                        key={i}
                        className="link"
                        onClick={() =>
                          move(
                            dir
                              .split("/")
                              .slice(0, i + 1)
                              .join("/"),
                          )
                        }
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {last &&
                    last !== dir &&
                    items.some((v) => folder(v) && v.path === last) && (
                      <button className="link" onClick={() => move(last)}>
                        Last destination · {leaf(last)}
                      </button>
                    )}
                  {creating ? (
                    <div className="stack">
                      <label>
                        New destination folder
                        <input
                          value={child}
                          onChange={(e) => setChild(e.target.value)}
                        />
                      </label>
                      <div className="filters">
                        <button
                          className="outlineBtn"
                          disabled={!child || !!busy}
                          onClick={addFolder}
                        >
                          Create folder
                        </button>
                        <button
                          className="link"
                          onClick={() => createHere(false)}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button className="link" onClick={() => createHere(true)}>
                      <FolderPlus />
                      New folder
                    </button>
                  )}
                  <div className="dirGrid">
                    {selected.map((v) => (
                      <button
                        className="outlineBtn"
                        key={v.path}
                        onClick={() => move(v.path)}
                      >
                        <Folder />
                        {leaf(v.path)}
                      </button>
                    ))}
                  </div>
                  {!selected.length && (
                    <small>
                      No subfolders here. Choose Done to use this folder.
                    </small>
                  )}
                </div>
              )}
            </div>
            <label>
              {create
                ? "Folder name"
                : zip
                  ? "Artwork folder name"
                  : "New subfolder (optional)"}
              <input
                autoFocus={create}
                value={sub}
                placeholder={create ? "Boundaries" : "Folder name"}
                onChange={(e) => {
                  rename(e.target.value);
                  warn(undefined);
                }}
              />
            </label>
            {conflict?.existing && (
              <div className="stack warning">
                <b>This artwork folder already exists.</b>
                {conflict.identical && (
                  <p>
                    All files in this package are already present with identical
                    contents.
                  </p>
                )}
                <div className="filters">
                  {conflict.folder && (
                    <button
                      className="primary"
                      onClick={() =>
                        done(conflict.path!, "Opened existing folder.")
                      }
                    >
                      Open existing folder
                    </button>
                  )}
                  <button
                    className="outlineBtn"
                    onClick={() => {
                      warn(undefined);
                      rename(conflict.suggestion!);
                    }}
                  >
                    Import as a new version
                  </button>
                  <button className="link" onClick={() => browse(true)}>
                    Choose another folder
                  </button>
                </div>
              </div>
            )}
          </>
        )}
        {busy && (
          <div role="status">
            <progress />
            {busy}
          </div>
        )}
        {(error || conflict?.error) && (
          <p className="warning" role="alert">
            {error || conflict?.error}
          </p>
        )}
        <div className="filters">
          {!conflict?.existing && (
            <button
              className="primary"
              onClick={submit}
              disabled={
                creating ||
                !!busy ||
                (create ? !sub : !names.length) ||
                (zip && (!id || !sub || conflict?.existing !== false)) ||
                (model && !title.trim())
              }
            >
              {create ? (
                <>
                  <FolderPlus />
                  Create folder
                </>
              ) : zip ? (
                "Import"
              ) : (
                "Upload"
              )}
            </button>
          )}
          <button className="link" disabled={!!busy} onClick={close}>
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
