import { useState, useEffect, useRef } from "react";
import {
  Archive,
  Trash2,
  Folder,
  Copy,
  FolderInput,
  Layers,
  PenLine,
  House,
  RotateCcw,
  ArrowUpRight,
  Image as ImageIcon,
  Columns2,
  Info,
} from "lucide-react";
import { request, Row } from "./model";
import { filesFor, progress } from "./catalog.mjs";
import {
  Entry,
  leaf,
  parent,
  folder,
  Thumb,
  picture,
  artUrl,
  technical,
} from "./folderTools";
import { folderLabel } from "./packageView";
import { Modal } from "./parts";
import { Compare, friendly } from "./artwork";
import { Model } from "./assetDetail";
import { inside, versionOf, suffix } from "./families.mjs";
import "./manageArt.css";
type BinItem = {
  id: string;
  dir: boolean;
  original: string;
  date: string;
  size: number;
  files: number;
  folders: number;
  problem?: string;
  names: string[];
};
const labels = {
  rename: "Rename",
  move: "Move to",
  duplicate: "Duplicate",
  version: "Create new version",
  archive: "Archive artwork",
  unarchive: "Restore",
  bin: "Move to bin",
  delete: "Delete permanently",
  restore: "Restore",
  current: "Make current version",
  info: "Technical information",
};
type Action = keyof typeof labels;
type Task = { action: Action; item: Entry; bin?: BinItem };
type Group = { versions: Entry[]; current?: Entry; active: Entry[] };
export type Manage =
  Task | { action: "archives" | "trash" | "compare" | "recovery" };
type Start = (m: Manage) => void;
type Result = {
  original: string;
  to?: string;
  dir: boolean;
  action: Action;
  fallback?: string;
  review: string;
  files: number;
  folders: number;
  size: number;
  block: string;
  conflict: string;
  notes: string[];
  names: string[];
};
const size = (n: number) =>
  n < 1024
    ? n + " bytes"
    : n < 1048576
      ? (n / 1024).toFixed(1) + " KB"
      : (n / 1048576).toFixed(1) + " MB";
function display(p: string) {
  const { name, detail } = folderLabel(p);
  return [name, detail].filter(Boolean).join(" · ");
}
export function Actions({
  item,
  start,
  pack,
  group,
  open,
}: {
  item: Entry;
  start: Start;
  pack: boolean;
  group?: Group;
  open?: () => void;
}) {
  const act = (action: Action, icon: React.ReactNode) => (
    <button className="link" onClick={() => start({ item, action })}>
      {icon}
      {labels[action]}
    </button>
  );
  return (
    <>
      {open && (
        <button className="link" onClick={open}>
          <ArrowUpRight />
          Open
        </button>
      )}
      {!item.archived && (
        <>
          {act("rename", <PenLine />)}
          {act("move", <FolderInput />)}
          {act("duplicate", <Copy />)}
          {pack && act("version", <Layers />)}
          {group &&
            group.current?.path !== item.path &&
            act("current", <Layers />)}
        </>
      )}
      {item.archived
        ? act("unarchive", <RotateCcw />)
        : act("archive", <Archive />)}
      {act("bin", <Trash2 />)}
    </>
  );
}
export function VersionSwitch({
  dir,
  group,
  go,
  start,
  rows,
}: {
  dir: string;
  group: Group;
  go: (p: string) => void;
  start: Start;
  rows: Row[];
}) {
  const item = group.versions.find((v) => v.path === dir)!;
  function status(v: Entry) {
    const linked = rows.filter(
      (r) =>
        r.kind === "asset" && filesFor(r).some((f) => inside(f.path, v.path)),
    );
    const tags = [
      v.archived
        ? "Archived"
        : v.path === group.current?.path
          ? "Current"
          : group.current && versionOf(v.path)!.number > versionOf(group.current.path)!.number
            ? "Alternative"
            : "Previous",
    ];
    for (const tag of ["Approved", "In game"])
      if (linked.some((r) => progress(r).includes(tag))) tags.push(tag);
    return "Version " + versionOf(v.path)?.number + " — " + tags.join(" · ");
  }
  return (
    <>
      <select
        className="versionPicker"
        aria-label="Artwork version"
        value={dir}
        onChange={(e) => go(e.target.value)}
      >
        {group.versions.map((v) => (
          <option key={v.path} value={v.path}>
            {status(v)}
          </option>
        ))}
      </select>
      {group.current?.path !== dir && !item.archived && (
        <button
          className="link"
          onClick={() => start({ action: "current", item })}
        >
          Make current version
        </button>
      )}
      {item.archived && (
        <button
          className="link"
          onClick={() => start({ action: "unarchive", item })}
        >
          Restore
        </button>
      )}
      <button className="link" onClick={() => start({ action: "compare" })}>
        <Columns2 />
        Compare versions
      </button>
    </>
  );
}
function CompareVersions({
  group,
  dir,
  items,
  close,
}: {
  group: Group;
  dir: string;
  items: Entry[];
  close: () => void;
}) {
  const [other, pick] = useState(
      group.versions.find((v) => v.path !== dir)!.path,
    ),
    [view, select] = useState("Concept"),
    [model, inspect] = useState<Entry>(),
    [comparing, compare] = useState(false);
  const options = ["Concept", "Front", "Back", "Left", "Right", "Screenshots"];
  function media(p: string) {
    const entries = items.filter((v) => inside(v.path, p) && !folder(v));
    const pics = entries.filter((v) => picture(v) && !technical(v));
    const section = (x: Entry) =>
      x.path
        .slice(p.length + 1)
        .split("/")[0]
        .toLowerCase();
    const matches = pics.filter((v) =>
      view === "Screenshots"
        ? ["review", "screenshots"].includes(section(v))
        : view === "Concept"
          ? ["design", "references"].includes(section(v)) ||
            section(v) === leaf(v.path).toLowerCase()
          : section(v) === "tripo" &&
            friendly(leaf(v.path)).replace(/^Rear$/, "Back") === view,
    );
    return {
      p,
      matches: matches.sort(
        (a, b) =>
          Number(/concept/i.test(b.path)) - Number(/concept/i.test(a.path)),
      ),
      models: entries.filter(
        (v) =>
          /\.glb$/i.test(v.path) &&
          v.size <= 64 * 1024 * 1024 &&
          !["history", "archive"].includes(section(v)),
      ),
    };
  }
  const viewAngle = useRef<[number, number, number]>([0, 0, 1]);
  const sides = [media(dir), media(other)];
  if (model)
    return (
      <Model
        viewAngle={viewAngle}
        file={{ path: model.path, role: model.kind }}
        url={artUrl(model.path, "download")}
        close={() => inspect(undefined)}
      />
    );
  if (comparing)
    return (
      <Compare
        items={sides
          .flatMap((side) =>
            side.matches.map((v, i) => ({
              i,
              url: artUrl(v.path, "full"),
              f: {
                path: v.path,
                role: view,
                caption:
                  "Version " + versionOf(side.p)?.number + " · " + leaf(v.path),
              },
            })),
          )
          .sort((a, b) => a.i - b.i)}
        close={() => compare(false)}
      />
    );
  return (
    <Modal close={close}>
      <div className="stack manage">
        <h2>Compare versions</h2>
        <div className="filters">
          <select
            aria-label="Compare with"
            value={other}
            onChange={(e) => pick(e.target.value)}
          >
            {group.versions
              .filter((v) => v.path !== dir)
              .map((v) => (
                <option key={v.path} value={v.path}>
                  {display(v.path)}
                </option>
              ))}
          </select>
          <select
            aria-label="Artwork to compare"
            value={view}
            onChange={(e) => select(e.target.value)}
          >
            {options.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="versionPair">
          {sides.map(({ p, matches, models }) => (
            <section key={p} className="stack">
              <b>Version {versionOf(p)?.number}</b>
              {matches[0] ? (
                <Thumb v={matches[0]} />
              ) : (
                <p>No matching artwork</p>
              )}
              {models.map((v) => (
                <button
                  key={v.path}
                  className="link"
                  onClick={() => inspect(v)}
                >
                  Preview {leaf(v.path)}
                </button>
              ))}
            </section>
          ))}
        </div>
        <button
          className="outlineBtn"
          disabled={!sides.every((s) => s.matches.length)}
          onClick={() => compare(true)}
        >
          Compare full images
        </button>
      </div>
    </Modal>
  );
}
function Destination({
  dir,
  move,
  items,
  source,
}: {
  dir: string;
  move: (p: string) => void;
  items: Entry[];
  source: string;
}) {
  const [name, set] = useState(""),
    [creating, create] = useState(false),
    [error, report] = useState("");
  const last = localStorage.artDestination;
  const parts = dir.split("/");
  async function add() {
    try {
      const result = await request("art/mkdir", { parent: dir, name });
      move(result.path);
      create(false);
      set("");
      report("");
    } catch (e) {
      report(String(e));
    }
  }
  return (
    <div className="stack destination">
      <div className="crumbs">
        <button className="link" onClick={() => move("Art")}>
          <House />
          Home
        </button>
        {parts.map((n, i) => (
          <span key={i}>
            ›
            <button
              className="link"
              onClick={() => move(parts.slice(0, i + 1).join("/"))}
            >
              {n}
            </button>
          </span>
        ))}
      </div>
      <div className="dirGrid">
        {items
          .filter(
            (v) =>
              folder(v) &&
              !v.archived &&
              parent(v.path) === dir &&
              !inside(v.path, source),
          )
          .map((v) => (
            <button
              key={v.path}
              className="outlineBtn"
              onClick={() => move(v.path)}
            >
              <Folder />
              <span>{leaf(v.path)}</span>
            </button>
          ))}
      </div>
      <div className="filters">
        {last &&
          last !== dir &&
          !inside(last, source) &&
          items.some((v) => v.path === last && !v.archived) && (
            <button className="link" onClick={() => move(last)}>
              Last destination · {leaf(last)}
            </button>
          )}
        <button className="link" onClick={() => create(!creating)}>
          New folder
        </button>
      </div>
      {creating && (
        <div className="filters">
          <input
            aria-label="New destination folder"
            value={name}
            onChange={(e) => set(e.target.value)}
          />
          <button className="outlineBtn" disabled={!name} onClick={add}>
            Create folder
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function Confirm({
  task,
  items,
  close,
  done,
  start,
}: {
  task: Task;
  items: Entry[];
  close: () => void;
  done: (r: Result) => void;
  start: Start;
}) {
  const { item, action, bin } = task;
  const original = item.path,
    name = leaf(original),
    dir = folder(item),
    end = dir ? suffix(name) : name.match(/\.[^.]+$/)?.[0] || "";
  const stem = name.slice(0, name.length - end.length);
  const [title, set] = useState(
    action === "rename"
      ? stem
      : action === "duplicate"
        ? stem + "_Copy" + (dir ? "" : end)
        : name,
  );
  const [dest, move] = useState(parent(original)),
    [mode, choose] = useState("complete"),
    [asVersion, version] = useState(false),
    [picker, browse] = useState(action === "move");
  const [review, plan] = useState<Result>(),
    [busy, wait] = useState(false),
    [error, report] = useState(""),
    [percent, update] = useState(0),
    [typed, type] = useState(""),
    [confirm, agree] = useState(false);
  const rename = ["rename", "duplicate", "restore"].includes(action);
  const input = {
    action: action === "info" ? "archive" : action,
    path: original,
    id: bin?.id,
    parent: dest,
    name: rename ? title + (action === "rename" ? end : "") : undefined,
    asVersion,
    mode,
    permanent: action === "delete",
  };
  const body = JSON.stringify(input);
  useEffect(() => {
    let live = true;
    plan(undefined);
    report("");
    const id = setTimeout(
      () =>
        request("art/manage", JSON.parse(body))
          .then((r) => {
            if (live) plan(r);
          })
          .catch((e) => {
            if (live) report(String(e));
          }),
      130,
    );
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [body]);
  async function submit() {
    if (!review || busy) return;
    wait(true);
    report("");
    const timer = setInterval(
      () =>
        request("art/management")
          .then((r) => {
            if (r.progress?.size)
              update(Math.floor((100 * r.progress.done) / r.progress.size));
          })
          .catch(() => {}),
      400,
    );
    try {
      const result = await request("art/manage", {
        ...input,
        review: review.review,
        confirmed: true,
        confirmName: typed,
      });
      if (["move", "restore", "duplicate"].includes(action))
        localStorage.artDestination = dest;
      done(result);
    } catch (e) {
      report(String(e));
      wait(false);
    } finally {
      clearInterval(timer);
    }
  }
  const label = labels[action],
    danger = action === "delete";
  const blocked = review?.block || review?.conflict;
  return (
    <Modal
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="stack manage">
        <h2>
          {action === "bin"
            ? "Move " + display(original) + " to the bin?"
            : label}
        </h2>
        <div className="artLocation">
          <small>
            {action === "rename" ? "Current name" : "Original location"}
          </small>
          <b>{action === "rename" ? name : original}</b>
        </div>
        <fieldset disabled={busy} className="stack">
          {rename && !asVersion && (
            <label>
              New name
              <div className="filters">
                <input
                  aria-label="New name"
                  value={title}
                  onChange={(e) => set(e.target.value)}
                />
                {action === "rename" && end && <b>{end}</b>}
              </div>
            </label>
          )}
          {action === "version" && (
            <label>
              Version contents
              <select value={mode} onChange={(e) => choose(e.target.value)}>
                <option value="complete">Duplicate complete package</option>
                <option value="artwork">
                  Copy artwork and instructions only
                </option>
                <option value="empty">Create an empty version folder</option>
              </select>
            </label>
          )}
          {["duplicate", "restore"].includes(action) && (
            <div className="filters">
              <button className="link" onClick={() => browse(!picker)}>
                Choose another destination
              </button>
              {action === "restore" && dir && (
                <label>
                  <input
                    type="checkbox"
                    checked={asVersion}
                    onChange={(e) => version(e.target.checked)}
                  />{" "}
                  Restore as a new version
                </label>
              )}
            </div>
          )}
          {picker && (
            <Destination
              dir={dest}
              move={move}
              items={items}
              source={original}
            />
          )}
          {review?.to && (
            <div className="artLocation">
              <small>New location</small>
              <b>{review.to}</b>
            </div>
          )}
          {["version", "duplicate"].includes(action) && (
            <p>
              This creates a separate candidate without approvals, model
              preferences or Asset Library registration.
            </p>
          )}
          {action === "archive" && (
            <p>
              Hide this item in Art Folders. Files and links stay in place.
              Restore it from More → Archived artwork.
            </p>
          )}
          {action === "current" && (
            <p>
              Open this version by default. Approvals, production history and
              Game files stay unchanged.
            </p>
          )}
          {action === "bin" && (
            <p>You can restore it later from the Artwork Bin.</p>
          )}
          {review && (
            <>
              <details>
                <summary>
                  {review.files} files · {review.folders} folders ·{" "}
                  {size(review.size)}
                </summary>
                <div className="names">
                  {review.names.map((n) => (
                    <div key={n}>{n}</div>
                  ))}
                </div>
              </details>
              {!!review.notes.length && (
                <div className="artLocation">
                  <b>Connections and version choices</b>
                  {review.notes.map((n, i) => (
                    <p key={i}>{n}</p>
                  ))}
                </div>
              )}
              {blocked && action !== "info" && <p role="alert">{blocked}</p>}
            </>
          )}
          {danger && !blocked && (
            <div className="stack erase">
              <p>
                These files will be permanently deleted. Studio cannot undo
                this.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={confirm}
                  onChange={(e) => agree(e.target.checked)}
                />{" "}
                I understand this cannot be undone.
              </label>
              {dir && (
                <label>
                  Type {name} to confirm
                  <input
                    aria-label="Confirm folder name"
                    value={typed}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
              )}
            </div>
          )}
          {busy && (
            <p role="status">
              {["duplicate", "version"].includes(action)
                ? "Copying artwork… " + percent + "%"
                : "Applying changes…"}
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="filters">
            <button className="outlineBtn" onClick={close}>
              {action === "info" ? "Close" : "Cancel"}
            </button>
            {action !== "info" && (
              <button
                className={danger ? "primary destructive" : "primary"}
                disabled={
                  !review ||
                  !!blocked ||
                  busy ||
                  (danger && (!confirm || (dir && typed !== name)))
                }
                onClick={submit}
              >
                {action === "move" ? "Move here" : label}
              </button>
            )}
            {review?.block && !bin && !item.archived && (
              <button
                className="link"
                onClick={() => start({ action: "archive", item })}
              >
                Archive instead
              </button>
            )}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
}
export function Manager({
  task,
  items,
  group,
  dir,
  start,
  done,
  close,
  view,
}: {
  task: Manage;
  items: Entry[];
  group?: Group;
  dir: string;
  start: Start;
  done: (r: Result) => void;
  close: () => void;
  view: (v: Entry) => void;
}) {
  const [bins, setBins] = useState<BinItem[]>([]),
    [error, report] = useState(""),
    [loading, wait] = useState(true);
  useEffect(() => {
    if (task.action === "trash")
      request("art/bin")
        .then((r) => {
          setBins(r.items);
          if (r.missing)
            report(
              "Some bin entries are missing. Check the separate Art backup.",
            );
        })
        .catch((e) => report(String(e)))
        .finally(() => wait(false));
  }, [task.action]);
  if ("item" in task)
    return (
      <Confirm
        key={task.action + task.item.path}
        task={task}
        items={items}
        start={start}
        close={close}
        done={done}
      />
    );
  if (task.action === "compare" && group)
    return (
      <CompareVersions group={group} items={items} dir={dir} close={close} />
    );
  if (task.action === "recovery")
    return (
      <Modal close={close}>
        <div className="stack manage">
          <h2>Interrupted artwork change</h2>
          <p>
            Studio will check the recorded locations and contents. An unfinished
            move will return to its original location where safe. A partial copy
            will go to the Artwork Bin. If the files have changed, Studio will
            stop for review.
          </p>
          {error && <p role="alert">{error}</p>}
          <button
            className="primary"
            onClick={() =>
              request("art/recover", { confirm: true })
                .then(() => location.reload())
                .catch((e) => report(String(e)))
            }
          >
            Check and recover
          </button>
        </div>
      </Modal>
    );
  const trash = task.action === "trash",
    archives = items.filter((v) => v.archived);
  return (
    <Modal close={close}>
      <div className="stack manage">
        <h2>{trash ? "Artwork Bin" : "Archived artwork"}</h2>
        <p>
          {trash
            ? "Restore original files here. Back up the entire Art folder separately, including the bin."
            : "These files are still in their original locations. Restore to show them in Art Folders."}
        </p>
        {trash ? (
          loading ? (
            <p>Checking the bin…</p>
          ) : !bins.length ? (
            <p>The Artwork Bin is empty.</p>
          ) : (
            bins.map((bin) => {
              if (bin.problem) return <p key={bin.id}>{bin.problem}</p>;
              const item = {
                path: bin.original,
                kind: bin.dir ? "Folder" : "File",
                size: bin.size,
                key: bin.id,
                linkable: false,
                added: 0,
              };
              return (
                <article className="managedRow" key={bin.id}>
                  <div className="assetCover">
                    <ImageIcon />
                    {bin.names.some((n) => /\.(png|webp|jpe?g)$/i.test(n)) && (
                      <img
                        src={"/api/art/bin/thumb?id=" + bin.id}
                        alt=""
                        onError={(e) => (e.currentTarget.hidden = true)}
                      />
                    )}
                  </div>
                  <div>
                    <h3>{display(bin.original)}</h3>
                    <small>{bin.original}</small>
                    <p>
                      {new Date(bin.date).toLocaleString("en-GB")} ·{" "}
                      {size(bin.size)}
                    </p>
                    <details>
                      <summary>View details</summary>
                      <div className="names">
                        {bin.names.map((n) => (
                          <div key={n}>{n}</div>
                        ))}
                      </div>
                    </details>
                    <div className="filters">
                      <button
                        className="outlineBtn"
                        onClick={() => start({ action: "restore", item, bin })}
                      >
                        Restore
                      </button>
                      <button
                        className="link erase"
                        onClick={() => start({ action: "delete", item, bin })}
                      >
                        Delete permanently
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )
        ) : archives.length ? (
          archives.map((item) => (
            <article className="managedRow" key={item.path}>
              <Thumb
                v={item}
                cover={items.find(
                  (v) =>
                    inside(v.path, item.path) && picture(v) && !technical(v),
                )}
              />
              <div>
                <h3>{display(item.path)}</h3>
                <small>{item.path}</small>
                <div className="filters">
                  <button className="link" onClick={() => view(item)}>
                    View
                  </button>
                  <button
                    className="outlineBtn"
                    onClick={() => start({ action: "unarchive", item })}
                  >
                    Restore
                  </button>
                  <button
                    className="link"
                    onClick={() => start({ action: "bin", item })}
                  >
                    Move to bin
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <p>No archived artwork.</p>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </Modal>
  );
}
