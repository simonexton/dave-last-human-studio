import { Actions, Manager, VersionSwitch, Manage } from "./manageArt";
import { families, inside } from "./families.mjs";
import { Archive, Trash2, Info } from "lucide-react";
import { ImportArt, Mode, counts as summaryCounts } from "./importArt";
import { PackageView, packagesFor, folderLabel } from "./packageView";
import {
  Camera,
  Ellipsis,
  FileArchive,
  Upload,
  FolderPlus,
} from "lucide-react";
import "./production.css";
import {
  useImperativeHandle,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  House,
  ArrowLeft,
  ChevronRight,
  Folder,
  FolderOpen,
  LayoutGrid,
  List,
  RefreshCw,
  HelpCircle,
  FileText,
  Clock3,
} from "lucide-react";
import { request, Row, Media } from "./model";
import { Props } from "./assetTools";
import { filesFor, nameOf, modelPath } from "./catalog.mjs";
import { ImageViewer } from "./artwork";
import { Model } from "./assetDetail";
import { Modal } from "./parts";
import {
  Entry,
  folder,
  picture,
  technical,
  artUrl,
  parent,
  leaf,
  codex,
  Thumb,
  Locations,
  Connect,
  DocumentView,
  Help,
  selectionZip,
  copyInstructions,
} from "./folderTools";

function ago(ms: number) {
  const minutes = Math.floor((Date.now() - ms) / 60000);
  if (minutes < 1) return "Just now";
  const [n, unit] =
    minutes < 60
      ? [minutes, "min"]
      : minutes < 1440
        ? [Math.floor(minutes / 60), "hr"]
        : [Math.floor(minutes / 1440), "day"];
  return n + " " + unit + (unit === "day" && n !== 1 ? "s" : "") + " ago";
}
function group(items: Entry[], tech: boolean) {
  const all = items.filter((v) => tech || !technical(v));
  const children = new Map<string, Entry[]>(),
    counts = new Map<string, number>(),
    covers = new Map<string, Entry>();
  for (const v of all) {
    let dir = parent(v.path);
    if (!children.has(dir)) children.set(dir, []);
    children.get(dir)!.push(v);
    if (folder(v)) continue;
    while (dir) {
      counts.set(dir, 1 + (counts.get(dir) || 0));
      const prev = covers.get(dir);
      if (
        ((picture(v) && !technical(v)) || v.preview) &&
        (!prev ||
          (prev.preview && !v.preview) ||
          (/concept|reference/i.test(v.path) &&
            !/concept|reference/i.test(prev.path)))
      )
        covers.set(dir, v);
      dir = dir === "Art" ? "" : parent(dir);
    }
  }
  return { all, children, counts, covers };
}
const media = (v: Entry): Media => ({ path: v.path, role: v.kind });
const sort = (a: Entry, b: Entry) =>
  leaf(a.path).localeCompare(leaf(b.path), "en", { numeric: true });
const title = (v: Entry) =>
  folder(v) || v.kind === "Document"
    ? leaf(v.path)
    : leaf(v.path)
        .replace(/\.[^.]+$/, "")
        .replace(/_/g, " ");
export function ArtFolders(
  props: Props & {
    active: boolean;
    homeRef: React.Ref<() => void>;
    refreshRecords: () => Promise<void>;
  },
) {
  const [, tick] = useState(0);
  useEffect(() => {
    const clock = setInterval(() => tick((n) => n + 1), 60000);
    return () => clearInterval(clock);
  }, []);
  const [task, start] = useState<Manage>(),
    [include, includeArchived] = useState(false),
    [raw, unfold] = useState(false),
    [pendingOperation, warn] = useState(false);
  useEffect(() => {
    if (props.active)
      request("art/management")
        .then((r) => warn(!!r.pending))
        .catch(() => {});
  }, [props.active, task]);
  const noticeUntil = useRef(0);
  const [operation, begin] = useState<{ mode: Mode; file?: File }>(),
    [plain, standard] = useState(false),
    [revision, reload] = useState(0);
  const take = (mode: Mode, file?: File) => begin({ mode, file });
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  useEffect(() => {
    if (!props.active) return;
    const over = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      const files = e.dataTransfer?.files;
      if (!files?.length) return;
      e.preventDefault();
      if (document.querySelector("dialog[open]")) return;
      if (files.length === 1 && /\.zip$/i.test(files[0].name))
        begin({ mode: "zip", file: files[0] });
      else show("Drop one ZIP here, or choose More → Upload files.");
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [props.active]);
  const [dir, setDir] = useState("Art"),
    [items, set] = useState<Entry[]>([]),
    [ready, loaded] = useState(false),
    [msg, show] = useState(""),
    [error, report] = useState(""),
    [query, search] = useState(""),
    [recent, expand] = useState(false),
    [tech, reveal] = useState(false),
    [list, toggle] = useState(localStorage.artStyle === "list"),
    [selected, pick] = useState<string[]>([]),
    [help, explain] = useState(false),
    [view, preview] = useState<Entry>(),
    [connect, link] = useState<{ files: Entry[]; initial: string }>(),
    [limit, more] = useState(80);
  const index = useRef({ version: "", known: new Set<string>() }),
    refresh = useRef(() => {});
  const scroll = useRef(0);
  function home() {
    go("Art", dir !== "Art");
    scroll.current = 0;
    reveal(false);
    show("");
    more(80);
    window.scrollTo(0, 0);
  }
  useImperativeHandle(props.homeRef, () => home);
  function go(p: string, push = true, offset = 0) {
    setOpen(false);
    if (push && dir !== p) {
      history.replaceState({ art: dir, y: window.scrollY }, "");
      history.pushState({ art: p }, "");
    }
    scroll.current = offset;
    setDir(p);
    includeArchived(false);
    unfold(false);
    standard(localStorage["packageView:" + p] === "files");
    reveal(false);
    show("");
    search("");
    expand(false);
    pick([]);
    more(Math.max(80, Math.ceil(scroll.current / 50)));
    preview(undefined);
  }
  useEffect(() => {
    if (!props.active) return;
    const restoreMode = history.scrollRestoration;
    history.scrollRestoration = "manual";
    history.replaceState({ art: dir, y: scroll.current }, "");
    const pop = (e: PopStateEvent) =>
      go(e.state?.art || "Art", false, e.state?.y || 0);
    window.addEventListener("popstate", pop);
    let stopped = false,
      pending = false,
      queued = false;
    async function load(force = false) {
      if (pending && force) {
        queued = true;
        show("Refreshing folder…");
        return;
      }
      if (pending || (document.hidden && !force)) return;
      if (force) show("Refreshing folder…");
      pending = true;
      try {
        const data = await request(
          "art?folder=" +
            encodeURIComponent(dir) +
            "&version=" +
            index.current.version +
            (force || (!index.current.version && revision > 0)
              ? "&refresh=1"
              : ""),
        );
        if (stopped) return;
        report("");
        if (data.items) {
          const next: Entry[] = data.items;
          const fresh = next.filter(
            (v) =>
              !v.archived &&
              !index.current.known.has(v.path) &&
              v.added > Number(localStorage.lastArtDiscovery || 0) &&
              !technical(v),
          );
          const photos = fresh.filter(picture);
          localStorage.lastArtDiscovery = String(
            next.reduce(
              (latest, v) => Math.max(latest, v.added),
              Number(localStorage.lastArtDiscovery || 0),
            ),
          );
          if (fresh.length && Date.now() > noticeUntil.current)
            show(
              photos.length &&
                photos.every((v) => parent(v.path) === parent(photos[0].path))
                ? photos.length +
                    " new image" +
                    (photos.length === 1 ? "" : "s") +
                    " found in " +
                    leaf(parent(photos[0].path)) +
                    "."
                : "New artwork found. See Recently added.",
            );
          index.current = {
            version: data.version,
            known: new Set(next.map((v) => v.path)),
          };
          set(next);
          loaded(true);
          pick((old) => old.filter((p) => index.current.known.has(p)));
          if (dir !== "Art" && !index.current.known.has(dir)) {
            go("Art", false);
            show("Folder unavailable. Showing Art.");
          }
        }
        if (force)
          show(
            data.items
              ? "Folder refreshed."
              : "Folder refreshed. No changes found.",
          );
      } catch (e) {
        if (!stopped) report(String(e));
      } finally {
        pending = false;
        if (queued && !stopped) {
          queued = false;
          void load(true);
        }
      }
    }
    refresh.current = () => load(true);
    const check = () => load();
    check();
    const timer = setInterval(check, 3500);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("popstate", pop);
      history.scrollRestoration = restoreMode;
    };
  }, [dir, props.active, revision]);
  useEffect(() => {
    if (!ready || !props.active) return;
    const pos = query || recent ? 0 : scroll.current;
    const restore = requestAnimationFrame(() => window.scrollTo(0, pos));
    const save = () => {
      if (!query && !recent)
        localStorage["artScroll:" + dir] = String(
          (scroll.current = window.scrollY),
        );
    };
    window.addEventListener("scroll", save);
    return () => {
      cancelAnimationFrame(restore);
      window.removeEventListener("scroll", save);
    };
  }, [ready, dir, props.active, !!query, recent]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => show(""), 5000);
      return () => clearTimeout(t);
    }
  }, [msg]);
  const archived = useMemo(
    () => items.filter((v) => v.archived).map((v) => v.path),
    [items],
  );
  const normalItems = useMemo(
    () =>
      items.filter(
        (v) => !archived.some((p) => inside(v.path, p) && !inside(dir, p)),
      ),
    [items, dir, archived],
  );
  const { all, children, counts, covers } = useMemo(
    () => group(normalItems, tech),
    [normalItems, tech],
  );
  const links = useMemo(() => {
    const map = new Map<string, Row[]>();
    for (const r of props.rows)
      if (r.kind === "asset")
        for (const f of filesFor(r)) {
          const key = f.path.toLowerCase();
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(r);
        }
    return map;
  }, [props.rows]);
  const local = children.get(dir) || [],
    term = query.trim().toLowerCase();
  const packages = useMemo(() => packagesFor(items), [items]);
  const groups = useMemo(() => families(items, packages), [items, packages]);
  const family = groups.get(dir);
  const currentItem = items.find((v) => v.path === dir);
  const labels = useMemo(() => {
    const matches = new Map<string, Set<string>>();
    for (const v of items) {
      const owners = links.get(v.path.toLowerCase());
      if (!owners || folder(v)) continue;
      let p = parent(v.path);
      if (
        /^(Source|Design|References|Tripo|Blender|Optimised|Optimized)$/i.test(
          leaf(p),
        )
      )
        p = parent(p);
      if (!packages.has(p)) continue;
      if (!matches.has(p)) matches.set(p, new Set());
      for (const r of owners) matches.get(p)!.add(nameOf(r));
    }
    return new Map(
      [...matches]
        .filter(([, names]) => names.size === 1)
        .map(([p, names]) => [p, [...names][0]]),
    );
  }, [items, links, packages]);
  const display = (p: string) => labels.get(p) || folderLabel(p).name;
  const hasPackage = packages.has(dir) && !term && !recent;
  const inPackage = hasPackage && !plain && !tech;
  function setView(files: boolean) {
    localStorage["packageView:" + dir] = files ? "files" : "overview";
    standard(files);
    reveal(false);
    pick([]);
    show("");
  }
  const hiddenSupport =
    items.some((v) => parent(v.path) === dir && technical(v)) && !tech;

  const packageFiles = hasPackage
    ? all.filter((v) => !folder(v) && v.path.startsWith(dir + "/"))
    : [];
  const latest = useMemo(() => {
    const groups = new Map(
      all.filter((v) => packages.has(v.path)).map((v) => [v.path, { ...v }]),
    );
    const itemsByPath = new Map(all.map((v) => [v.path, v]));
    // Keep the package, not a second card for a newly discovered container.
    const containers = new Set<string>();
    for (const path of groups.keys()) {
      for (let p = parent(path); p && p !== "Art"; p = parent(p))
        containers.add(p);
    }
    const loose: Entry[] = [];
    for (const v of all) {
      if (
        !v.added ||
        groups.has(v.path) ||
        containers.has(v.path) ||
        !(folder(v) || picture(v) || modelPath.test(v.path))
      )
        continue;
      let p = parent(v.path);
      while (p !== "Art" && !groups.has(p)) p = parent(p);
      const g = groups.get(p);
      if (
        g &&
        (v.added === itemsByPath.get(g.path)?.added ||
          /^(design|references|tripo|source|optimised|optimized|screenshots)(\/|$)/i.test(
            v.path.slice(g.path.length + 1),
          ))
      )
        g.added = Math.max(g.added, v.added);
      else loose.push(v);
    }
    return [...loose, ...groups.values()]
      .filter((v) => v.added)
      .sort(
        (a, b) => b.added - a.added || Number(folder(b)) - Number(folder(a)),
      );
  }, [all, packages]);
  const homeRecent = [
    ...new Map(
      latest.map((v) => {
        const item = groups.get(v.path)?.current || v;
        return [item.path, item] as const;
      }),
    ).values(),
  ];
  const listing = recent
    ? homeRecent
    : (term
        ? (include ? items.filter((v) => tech || !technical(v)) : all).filter(
            (v) =>
              (leaf(v.path) + (folder(v) ? " " + display(v.path) : ""))
                .toLowerCase()
                .includes(term),
          )
        : local.slice()
      ).sort(sort);
  const grouped =
    !term &&
    !recent &&
    !hasPackage &&
    local.some((v) => groups.get(v.path)?.active.length > 1);
  const visible =
    grouped && !raw
      ? listing.filter(
          (v) =>
            !groups.has(v.path) || groups.get(v.path).current?.path === v.path,
        )
      : listing;
  const dirs = visible.filter(folder),
    photos = visible.filter(picture),
    files = visible.filter((v) => !folder(v) && !picture(v));
  const guide = local.find(
    (v) => !folder(v) && leaf(v.path).toLowerCase() === "artwork_guide.md",
  );
  const doc = local.find((v) => !folder(v) && codex(v.path));
  const paths = dir.split("/");
  const available = (inPackage ? packageFiles : local).filter(
    (v) => v.linkable && !technical(v) && !links.has(v.path.toLowerCase()),
  );
  const close = () => preview(undefined);
  const normal = !term && !recent;
  const viewerItems =
    inPackage && view && picture(view)
      ? packageFiles.filter(picture)
      : view && picture(view)
        ? photos.some((v) => v.path === view.path)
          ? photos
          : [
              view,
              ...all.filter(
                (v) =>
                  picture(v) &&
                  parent(v.path) === parent(view.path) &&
                  v.path !== view.path,
              ),
            ]
        : [];
  const canPreview = (v: Entry) =>
    /\.glb$/i.test(v.path) && v.size > 0 && v.size <= 64 * 1024 * 1024;
  function card(v: Entry, compact = false) {
    const p = v.path,
      isDir = folder(v),
      familyCount = groups.get(p)?.active.length || 0,
      assets = links.get(p.toLowerCase()) || [],
      count = counts.get(p) || 0,
      subs = children.get(p)?.filter(folder).length || 0;
    return (
      <article className="artCard" key={p}>
        <button
          className="artOpen"
          aria-label={leaf(p)}
          title={isDir ? "Open " + p : leaf(p)}
          onClick={() => (isDir ? go(p) : preview(v))}
        >
          <Thumb v={v} cover={covers.get(p)} />
          <span className="artInfo">
            <b>
              {isDir && <Folder />}
              {isDir ? display(p) : title(v)}
            </b>
            {isDir && folderLabel(p).detail && (
              <small>
                {folderLabel(p).detail}
                {familyCount > 1 && (compact || (grouped && !raw))
                  ? " · " + familyCount + " versions"
                  : ""}
              </small>
            )}
            {archived.some((a) => inside(p, a)) && <small>Archived</small>}
            <small>
              {(compact || recent) && packages.has(p)
                ? summaryCounts(
                    all
                      .filter((x) => !folder(x) && x.path.startsWith(p + "/"))
                      .map((x) => x.path),
                  ) +
                  " · " +
                  ago(v.added)
                : compact || recent
                  ? leaf(parent(p)) + " · " + ago(v.added)
                  : term
                    ? parent(p)
                    : isDir
                      ? count +
                        " file" +
                        (count === 1 ? "" : "s") +
                        " · " +
                        subs +
                        " folder" +
                        (subs === 1 ? "" : "s")
                      : v.kind +
                        " · " +
                        leaf(p).split(".").pop()?.toUpperCase()}
            </small>
          </span>
        </button>
        <>
          {!compact && normal && picture(v) && (
            <input
              className="artCheck"
              aria-label={"Select " + leaf(p)}
              type="checkbox"
              checked={selected.includes(p)}
              onChange={(e) =>
                pick(
                  e.target.checked
                    ? [...selected, p]
                    : selected.filter((x) => x !== p),
                )
              }
            />
          )}
          <details
            className="artMenu"
            onToggle={(e) => {
              const el = e.currentTarget;
              if (!el.open) return;
              const bounds = el.getBoundingClientRect();
              el.classList.toggle("above", bounds.top > innerHeight / 2);
              el.classList.toggle("leftEdge", bounds.right < 260);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
          >
            <summary aria-label={"Options for " + leaf(p)}>•••</summary>
            <div
              className="paper stack"
              onClick={(e) => {
                if ((e.target as Element).closest("button,a"))
                  (
                    e.currentTarget.closest(".artMenu") as HTMLDetailsElement
                  ).open = false;
              }}
            >
              <Actions
                item={v}
                start={start}
                pack={packages.has(p)}
                group={groups.get(p)}
                open={() => (isDir ? go(p) : preview(v))}
              />
              {!isDir && (
                <>
                  <a className="link" download href={artUrl(p, "download")}>
                    Download original
                  </a>
                  {assets.length
                    ? assets.map((r) => (
                        <button
                          className="link"
                          key={r.id}
                          onClick={() => props.open(r)}
                        >
                          View asset
                          {assets.length > 1 ? " · " + nameOf(r) : ""}
                        </button>
                      ))
                    : v.linkable && (
                        <button
                          className="link"
                          onClick={() =>
                            link({
                              files: [v],
                              initial: leaf(p)
                                .replace(/\.[^.]+$/, "")
                                .replace(/_/g, " "),
                            })
                          }
                        >
                          Add to Asset Library
                        </button>
                      )}
                  {!normal && (
                    <button className="link" onClick={() => go(parent(p))}>
                      Show in Art Folders
                    </button>
                  )}
                </>
              )}
              <details className="cardMore">
                <summary>More options</summary>
                <Locations path={p} dir={isDir} show={show} />
                <button
                  className="link"
                  onClick={() => start({ action: "info", item: v })}
                >
                  <Info />
                  Technical information
                </button>
              </details>
            </div>
          </details>
        </>
      </article>
    );
  }
  function section(text: string, entries: Entry[], extra?: React.ReactNode) {
    return entries.length ? (
      <div className="stack">
        <div className="filters">
          <h2>{text}</h2>
          {extra}
        </div>
        <div
          className={
            "artGrid " +
            (list
              ? "rows"
              : text === "Images"
                ? "photoGrid"
                : text === "Files"
                  ? "fileGrid"
                  : "")
          }
        >
          {entries
            .slice(
              0,
              dir === "Art" && normal && text === "Folders"
                ? entries.length
                : limit,
            )
            .map((v) => card(v))}
        </div>
        {entries.length > limit &&
          !(dir === "Art" && normal && text === "Folders") && (
            <button className="outlineBtn" onClick={() => more(limit + 80)}>
              Show more
            </button>
          )}
      </div>
    ) : null;
  }
  return (
    <div className={"stack artBrowser" + (hasPackage ? " packageBrowser" : "")}>
      {pendingOperation && (
        <button
          className="outlineBtn"
          onClick={() => start({ action: "recovery" })}
        >
          Review interrupted artwork change
        </button>
      )}
      {task && (
        <Manager
          task={task}
          dir={dir}
          group={family}
          items={items}
          close={() => start(undefined)}
          start={start}
          view={(v) => {
            start(undefined);
            if (folder(v)) go(v.path);
            else preview(v);
          }}
          done={async (r) => {
            start(undefined);
            noticeUntil.current = Date.now() + 5000;
            const next =
              r.action === "archive" || r.action === "bin"
                ? r.fallback || parent(r.original)
                : r.action === "delete"
                  ? dir
                  : r.to
                    ? r.dir
                      ? r.to
                      : parent(r.to)
                    : r.original;
            const msg = {
              archive: "Artwork archived.",
              unarchive: "Artwork restored.",
              current: "Current version saved.",
              bin: "Moved to the Artwork Bin.",
              restore: "Artwork restored.",
              delete: "Permanently deleted.",
              version: "New version created.",
              duplicate: "Copy created.",
              rename: "Renamed.",
              move: "Artwork moved.",
              info: "",
            }[r.action];
            go(
              r.action === "current"
                ? r.original
                : !r.dir && r.action === "unarchive"
                  ? parent(r.original)
                  : next,
            );
            show(
              msg +
                (r.fallback
                  ? " Family default · " + leaf(r.fallback) + "."
                  : ""),
            );
            index.current.version = "";
            reload((n) => n + 1);
            if (["move", "rename"].includes(r.action))
              await props.refreshRecords().catch((e) => report(String(e)));
          }}
        />
      )}
      {operation && (
        <ImportArt
          mode={operation.mode}
          initial={operation.file}
          current={dir}
          items={normalItems}
          close={() => begin(undefined)}
          done={(path, msg) => {
            begin(undefined);
            const packageUpload =
              (operation.mode === "model" || operation.mode === "shots") &&
              path.startsWith(dir + "/");
            noticeUntil.current = Date.now() + 4500;
            go(packageUpload ? dir : path);
            reveal(false);
            show(msg);
            reload((n) => n + 1);
            window.scrollTo(0, 0);
          }}
        />
      )}

      <div className="filters artBar">
        <button
          className="outlineBtn artHome"
          title="Return to the Art root"
          onClick={home}
        >
          <House />
          Home
        </button>
        <button
          className="outlineBtn"
          aria-label="Back a folder"
          title={normal ? "Up one folder" : "Return to the current folder"}
          disabled={dir === "Art" && normal}
          onClick={() =>
            go(
              normal ? parent(dir) : dir,
              true,
              normal
                ? Number(localStorage["artScroll:" + parent(dir)] || 0)
                : scroll.current,
            )
          }
        >
          <ArrowLeft />
        </button>
        <nav aria-label="Art breadcrumbs">
          {paths.map((part, i) => (
            <span key={i}>
              {i > 0 && <ChevronRight />}
              <button
                aria-current={i === paths.length - 1 ? "location" : undefined}
                title={
                  (i === paths.length - 1 ? "Current folder · " : "Go to ") +
                  paths.slice(0, i + 1).join("/")
                }
                onClick={() =>
                  i === 0 ? home() : go(paths.slice(0, i + 1).join("/"))
                }
              >
                {part}
              </button>
            </span>
          ))}
        </nav>
        {!inPackage && (
          <>
            {" "}
            <input
              type="search"
              value={query}
              placeholder="Search Art…"
              aria-label="Search Art"
              onChange={(e) => {
                search(e.target.value);
                expand(false);
                pick([]);
                more(80);
              }}
            />
            <button className="primary" onClick={() => take("zip")}>
              <FileArchive />
              Import ZIP
            </button>
          </>
        )}
        {hasPackage && (
          <div
            className="filters packageToggle"
            role="group"
            aria-label="Package view"
          >
            {[false, true].map((files) => (
              <button
                key={String(files)}
                className={inPackage !== files ? "primary" : "outlineBtn"}
                aria-pressed={inPackage !== files}
                title={
                  files
                    ? "Browse the actual folder contents"
                    : "Show artwork and production actions"
                }
                onClick={() => setView(files)}
              >
                {files ? "Files & folders" : "Overview"}
              </button>
            ))}
          </div>
        )}

        {!inPackage && (
          <div className="displayStyle">
            <div className="flex gap-1">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  aria-pressed={list === v}
                  className="link"
                  title={v ? "Show as a list" : "Show as a grid"}
                  aria-label={v ? "List" : "Grid"}
                  onClick={() => {
                    localStorage.artStyle = v ? "list" : "grid";
                    toggle(v);
                  }}
                >
                  {v ? <List /> : <LayoutGrid />}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="folderMore" ref={menu}>
          <button
            aria-expanded={open}
            className="outlineBtn"
            aria-label="More"
            title="More folder options"
            onClick={() => setOpen(!open)}
          >
            <Ellipsis />
          </button>
          <div
            hidden={!open}
            className="paper folderOptions"
            onClick={(e) => {
              if ((e.target as Element).closest("button,input[type=checkbox]"))
                setOpen(false);
            }}
          >
            {currentItem && normal && (
              <Actions
                item={currentItem}
                pack={hasPackage}
                group={family}
                start={start}
              />
            )}
            <button
              className="link"
              onClick={() => start({ action: "archives" })}
            >
              <Archive />
              Archived artwork
            </button>
            <button className="link" onClick={() => start({ action: "trash" })}>
              <Trash2 />
              Artwork Bin
            </button>
            {inPackage && (
              <>
                <button className="primary" onClick={() => take("zip")}>
                  <FileArchive />
                  Import ZIP
                </button>
                <button className="link" onClick={() => take("shots")}>
                  <Camera />
                  Add screenshots
                </button>
                {guide && (
                  <button className="link" onClick={() => preview(guide)}>
                    <FileText />
                    View artwork guide
                  </button>
                )}
              </>
            )}

            <button className="outlineBtn" onClick={() => take("files")}>
              <Upload />
              Upload files
            </button>
            <button className="outlineBtn" onClick={() => take("new")}>
              <FolderPlus />
              New folder
            </button>

            <button
              className="outlineBtn"
              aria-label="Refresh"
              title="Refresh this folder"
              onClick={() => refresh.current()}
            >
              <RefreshCw />
              Refresh
            </button>

            <>
              {normal && (
                <>
                  <button
                    className="link"
                    onClick={() =>
                      request("art/path", {
                        path: dir,
                        folder: true,
                        open: true,
                      }).catch((e) => show(String(e)))
                    }
                  >
                    <FolderOpen />
                    Open in Explorer
                  </button>
                  <button
                    className="link"
                    onClick={() =>
                      request("art/path", { path: dir, folder: true })
                        .then((r) => navigator.clipboard.writeText(r.path))
                        .then(() => show("Path copied."))
                        .catch((e) => show(String(e)))
                    }
                  >
                    Copy folder path
                  </button>
                  {dir !== "Art" && !!available.length && (
                    <button
                      className="link"
                      onClick={() =>
                        link({
                          files: available,
                          initial: leaf(dir).replace(/_/g, " "),
                        })
                      }
                    >
                      Add to Asset Library
                    </button>
                  )}
                </>
              )}
              <label>
                <input
                  type="checkbox"
                  checked={tech}
                  onChange={(e) => {
                    if (inPackage) setView(true);
                    reveal(e.target.checked);
                    pick([]);
                  }}
                />{" "}
                Show technical files
              </label>
              <button className="link" onClick={() => explain(true)}>
                <HelpCircle />
                How it works
              </button>
            </>
          </div>
        </div>
      </div>
      {term && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => includeArchived(e.target.checked)}
          />{" "}
          Include archived artwork
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      {msg && (
        <p role="status" className="artToast">
          {msg}
        </p>
      )}
      {!ready && !error && <p>Opening Art…</p>}
      {ready && (
        <>
          {((dir === "Art" && normal) || recent) && (
            <div className="recentArt stack">
              <div className="filters">
                <h2>
                  <Clock3 /> Recently added
                </h2>
                <button
                  className="link"
                  onClick={() => {
                    expand(!recent);
                    pick([]);
                  }}
                >
                  {recent ? "Back to folders" : "View all"}
                </button>
              </div>
              {latest.length ? (
                <div className={"artGrid " + (recent && list ? "rows" : "")}>
                  {homeRecent
                    .slice(0, recent ? limit : 4)
                    .map((v) => card(v, !recent))}
                </div>
              ) : (
                <p>
                  Extract artwork into Art and your new folders, images and
                  models will appear here.
                </p>
              )}
              {recent && homeRecent.length > limit && (
                <button className="link" onClick={() => more(limit + 80)}>
                  Show more
                </button>
              )}
            </div>
          )}
          {inPackage && (
            <PackageView
              key={dir}
              dir={dir}
              entries={packageFiles}
              version={
                items.find((v) => v.path === dir + "/TRIPO.json")?.key || ""
              }
              preview={preview}
              show={show}
              take={take}
              label={display(dir)}
              versionControl={
                family?.versions.length > 1 ? (
                  <VersionSwitch
                    dir={dir}
                    group={family}
                    go={(p) => go(p)}
                    start={start}
                    rows={props.rows}
                  />
                ) : undefined
              }
            />
          )}
          {!recent && !inPackage && (
            <>
              {term && (
                <button className="link self-start" onClick={() => search("")}>
                  Clear search
                </button>
              )}
              {normal && doc && (
                <button
                  className="primary self-start"
                  onClick={() => preview(doc)}
                >
                  <FileText />
                  View Codex instructions
                </button>
              )}
              {normal && doc && (
                <button
                  className="link self-start"
                  onClick={() => copyInstructions(doc.path, show)}
                >
                  Copy instructions for Codex
                </button>
              )}
              {section(
                "Folders",
                dirs,
                grouped && (
                  <button className="link" onClick={() => unfold(!raw)}>
                    {raw ? "Group versions" : "Files & folders"}
                  </button>
                ),
              )}
              {selected.length > 0 && (
                <div className="filters selectionBar">
                  <b>{selected.length} selected</b>
                  <button
                    className="primary"
                    onClick={() =>
                      selectionZip(selected).catch((e) => show(String(e)))
                    }
                  >
                    Download selected ZIP
                  </button>
                  {selected.length === 1 && (
                    <a
                      download
                      className="link"
                      href={artUrl(selected[0], "download")}
                    >
                      Download original
                    </a>
                  )}
                  <button className="link" onClick={() => pick([])}>
                    Clear selection
                  </button>
                </div>
              )}
              {section(
                "Images",
                photos,
                normal && (
                  <button
                    className="link"
                    onClick={() => pick(photos.map((v) => v.path))}
                  >
                    Select all images
                  </button>
                ),
              )}
              {section("Files", files)}
              {!visible.length && (
                <p className="folderEmpty">
                  {term
                    ? "No matching files or folders."
                    : hiddenSupport
                      ? "Only supporting files are here. Select More → Show technical files to see them."
                      : "This folder is empty."}
                </p>
              )}
            </>
          )}
        </>
      )}
      {help && <Help close={() => explain(false)} />}
      {connect && (
        <Connect {...props} {...connect} close={() => link(undefined)} />
      )}
      {view &&
        (picture(view) ? (
          <ImageViewer
            source={viewerItems.map(media)}
            start={media(view)}
            close={close}
            url={(f, mode) => artUrl(f.path, mode)}
            actions={(f, note) => (
              <details className="viewerMore">
                <summary aria-label="More options">•••</summary>
                <Locations path={f.path} show={note} />
              </details>
            )}
          />
        ) : view.kind === "Document" || leaf(view.path) === "TRIPO.json" ? (
          <DocumentView v={view} close={close} />
        ) : canPreview(view) ? (
          <Model
            thumbKey={view.key}
            file={media(view)}
            url={artUrl(view.path, "download")}
            close={close}
          />
        ) : (
          <Modal close={close}>
            <div className="stack">
              <h2>{leaf(view.path)}</h2>
              <p>{view.kind} · Preview unavailable</p>
              <a className="link" href={artUrl(view.path, "download")} download>
                Download original
              </a>
              <Locations path={view.path} show={show} />
              {msg && <p>{msg}</p>}
            </div>
          </Modal>
        ))}
    </div>
  );
}
