import { useEffect, useState } from "react";
import {
  LayoutGrid,
  List,
  Boxes,
  ClipboardList,
  Hammer,
  Gamepad2,
  Eye,
  CheckCircle2,
  Search,
  HelpCircle,
} from "lucide-react";
import { Row, blank, request } from "./model";
import {
  imagePath,
  categoryOf,
  filters,
  progress,
  nameOf,
  role,
  filesFor,
  pictures,
} from "./catalog.mjs";
import { Props, Cover, mediaUrl, choices, Icon, FileCheck } from "./assetTools";
import { Modal } from "./parts";
type Group = { name: string; id: string; paths: string[]; confident: boolean };
type Report = {
  groups: Group[];
  matched: number;
  models: number;
  references: number;
  unavailable: number;
  offline: string[];
  limited: boolean;
  total: number;
};
function Discover({
  rows,
  commit,
  close,
  notice,
}: Props & { close: () => void; notice: (s: string) => void }) {
  const [result, set] = useState<Report>(),
    [selected, pick] = useState<Record<number, string>>({}),
    [names, rename] = useState<Record<number, string>>({}),
    [ignored, ignore] = useState<number[]>([]),
    [error, report] = useState(""),
    [busy, wait] = useState(false),
    [omit, skip] = useState<string[]>([]);
  useEffect(() => {
    request("discover")
      .then(set)
      .catch((e) => report(String(e)));
  }, []);
  const assets = rows
    .filter((r) => r.kind === "asset" && !r.archived)
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const [term, search] = useState(""),
    [dir, filter] = useState("");
  const linked = assets.flatMap((r) => filesFor(r).map((f) => ({ r, f })));
  const folders = [
    ...new Set(
      [
        ...linked.map((x) => x.f.path),
        ...(result?.groups.flatMap((g) => g.paths) || []),
      ].map((p) => p.slice(0, p.lastIndexOf("/"))),
    ),
  ].sort();
  const matches = (p: string, n: string) =>
    (!dir || p.startsWith(dir + "/")) &&
    (p + " " + n).toLowerCase().includes(term.toLowerCase());
  const visible = (g: Group) => g.paths.some((p) => matches(p, g.name));
  async function apply() {
    if (!result || busy) return;
    wait(true);
    try {
      const changes = new Map<string, Row>();
      result.groups.forEach((g, i) => {
        const target = selected[i];
        if (!target || ignored.includes(i)) return;
        const paths = g.paths.filter((p) => !omit.includes(p));
        if (!paths.length) return;
        const title = (names[i] ?? g.name).trim();
        if (
          target === "new" &&
          (!title ||
            [...assets, ...changes.values()].some(
              (r) => nameOf(r).toLowerCase() === title.toLowerCase(),
            ))
        )
          throw Error(
            "Give new assets distinct names or select the matching record.",
          );
        const r =
          target === "new"
            ? {
                ...blank("asset"),
                title,
                id: "asset-" + crypto.randomUUID(),
                source: "Studio file discovery",
              }
            : changes.get(target) || assets.find((r) => r.id === target)!;
        const media = [
          ...(r.media || []),
          ...paths.map((path) => ({ path, role: role(path) })),
        ];
        changes.set(r.id, { ...r, media, production: true });
      });
      if (!changes.size) throw Error("Select files to apply.");
      await commit([...changes.values()], {}, "catalogue");
      notice("Library updated · " + changes.size + " assets");
      close();
    } catch (e) {
      report(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <Modal close={close}>
      <div className="stack">
        <h2>Review file associations</h2>
        {!result && !error && (
          <p role="status">Looking through Art and Game…</p>
        )}
        {result && (
          <>
            <div className="scanFilter">
              <input
                type="search"
                placeholder="Search files and assets"
                aria-label="Search associations"
                value={term}
                onChange={(e) => search(e.target.value)}
              />
              <select
                aria-label="Filter by folder"
                value={dir}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All folders</option>
                {folders.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <details>
              <summary>Already linked files</summary>
              <div className="scanList">
                {linked
                  .filter(({ r, f }) => matches(f.path, nameOf(r)))
                  .map(({ r, f }) => (
                    <div key={r.id + f.path}>
                      {imagePath.test(f.path) && (
                        <img loading="lazy" alt="" src={mediaUrl(r, f)} />
                      )}
                      <b>{nameOf(r)}</b> · {f.path}
                    </div>
                  ))}
              </div>
            </details>
            <details>
              <summary>Scan summary</summary>
              <p>
                {result.total} files scanned · {result.matched} existing assets
                matched · {result.groups.filter((g) => !g.id).length} possible
                new groups · {result.references} references · {result.models}{" "}
                models ·{" "}
                {
                  result.groups
                    .filter((g) => !g.confident)
                    .flatMap((g) => g.paths).length
                }{" "}
                files to review · {result.unavailable} recorded files
                unavailable
              </p>
            </details>
            {(!!result.offline.length || result.limited) && (
              <p className="warning">
                Partial scan. {result.limited ? "Scan limit reached. " : ""}
                Unavailable folders · {result.offline.join(", ")}
              </p>
            )}
            <p>
              <b>New suggestions</b> · Check each group before applying.
              Suggestions leave originals in place. Ignoring a group skips it
              for this scan.
            </p>
            <button
              className="outlineBtn self-start"
              onClick={() =>
                pick({
                  ...selected,
                  ...Object.fromEntries(
                    result.groups.flatMap((g, i) =>
                      visible(g) && g.confident && !ignored.includes(i)
                        ? [[i, g.id]]
                        : [],
                    ),
                  ),
                })
              }
            >
              Accept all confident matches
            </button>
            <div className="scanList">
              {result.groups.map((g, i) =>
                !visible(g) || ignored.includes(i) ? null : (
                  <div key={i}>
                    <details>
                      <summary>
                        {g.name} · {g.paths.length}{" "}
                        {g.confident ? "· Confident match" : ""}
                      </summary>
                      {g.paths.map((p) => (
                        <label className="block text-sm py-1" key={p}>
                          <input
                            type="checkbox"
                            checked={!omit.includes(p)}
                            onChange={(e) =>
                              skip(
                                e.target.checked
                                  ? omit.filter((v) => v !== p)
                                  : [...omit, p],
                              )
                            }
                          />{" "}
                          {imagePath.test(p) && p.startsWith("Art/") && (
                            <img
                              loading="lazy"
                              alt=""
                              src={
                                "/api/art/file?mode=thumb&path=" +
                                encodeURIComponent(p)
                              }
                            />
                          )}
                          {role(p)} · {p}
                        </label>
                      ))}
                    </details>
                    <div className="flex gap-2">
                      <select
                        aria-label={"Associate " + g.name}
                        value={selected[i] || ""}
                        onChange={(e) =>
                          pick({ ...selected, [i]: e.target.value })
                        }
                      >
                        <option value="">
                          {g.id
                            ? "Suggested · " +
                              nameOf(rows.find((r) => r.id === g.id))
                            : "Select an asset…"}
                        </option>
                        <option value="new">Create a new asset</option>
                        {assets.map((r) => (
                          <option key={r.id} value={r.id}>
                            {nameOf(r)}
                          </option>
                        ))}
                      </select>
                      <button
                        className="link"
                        onClick={() => ignore([...ignored, i])}
                      >
                        Ignore
                      </button>
                    </div>
                    {selected[i] === "new" && (
                      <input
                        aria-label="New asset name"
                        value={names[i] ?? g.name}
                        onChange={(e) =>
                          rename({ ...names, [i]: e.target.value })
                        }
                      />
                    )}
                  </div>
                ),
              )}
              {!!result.groups.length &&
                !result.groups.some(
                  (g, i) => visible(g) && !ignored.includes(i),
                ) && <p>No remaining suggestions for this filter.</p>}
              {!result.groups.length &&
                "All discovered files are already indexed."}
            </div>
            <div className="flex gap-2">
              <button className="primary" disabled={busy} onClick={apply}>
                {busy
                  ? "Saving…"
                  : "Apply selected matches (" +
                    Object.keys(selected).filter(
                      (i) => selected[+i] && !ignored.includes(+i),
                    ).length +
                    ")"}
              </button>
              <button className="link" onClick={close}>
                Cancel
              </button>
            </div>
          </>
        )}
        {error && (
          <p className="warning" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
const sorts = [
  "Recently added",
  "Recently updated",
  "Name A–Z",
  "Name Z–A",
  "Progress",
  "Category",
];
export function AssetLibrary(
  props: Props & { scan: boolean; close: () => void },
) {
  const { rows, open, edit, catalog, scan, close } = props;
  const [tab, set] = useState("All assets"),
    [cat, choose] = useState(""),
    [term, type] = useState(""),
    [sort, order] = useState(sorts[1]),
    [list, toggle] = useState(() => localStorage.assetView === "list"),
    [limit, more] = useState(60),
    [message, notice] = useState("");
  const records = rows.filter((r) => r.kind === "asset" && !r.archived);
  const states = new Map(
    records.map((r) => [r.id, progress(r, catalog?.assets[r.id])]),
  );
  const statuses = (r: Row) => states.get(r.id)!;
  const main = (r: Row) => statuses(r).at(-1)!;
  const matches = records.filter(
    (r) =>
      !term.trim() ||
      [
        nameOf(r),
        r.title,
        r.body,
        r.assetDescription,
        r.assetNotes,
        categoryOf(r),
        r.variantGroup,
        ...(r.tags || []),
        ...statuses(r),
        ...filesFor(r).map((f) => f.path),
      ]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  const inTab = (r: Row, t: string) =>
    t === "Recently added"
      ? !!(r.created || r.catalogued) && !statuses(r).includes("Planning list")
      : statuses(r).includes(t);
  const group = matches.filter((r) => inTab(r, tab));
  const count = (t: string) =>
    matches.filter((r) => inTab(r, t) && (!cat || categoryOf(r) === cat))
      .length;
  const filtered = group
    .filter((r) => !cat || categoryOf(r) === cat)
    .sort((a, b) => {
      const title = nameOf(a).localeCompare(nameOf(b));
      switch (sort) {
        case sorts[2]:
          return title;
        case sorts[3]:
          return -title;
        case sorts[4]:
          return main(a).localeCompare(main(b)) || title;
        case sorts[5]:
          return categoryOf(a).localeCompare(categoryOf(b)) || title;
        default:
          return (
            (sort === sorts[1]
              ? (b.updated || "").localeCompare(a.updated || "")
              : String(b.created || b.catalogued || "").localeCompare(
                  String(a.created || a.catalogued || ""),
                )) ||
            Number(!!pictures(b).length) - Number(!!pictures(a).length) ||
            Number(!!b.cover) - Number(!!a.cover) ||
            Number(!!b.variantGroup) - Number(!!a.variantGroup) ||
            title
          );
      }
    });
  function clear() {
    set("All assets");
    choose("");
    type("");
    order(sorts[1]);
  }
  return (
    <div className="stack library">
      <div className="summaryBar">
        {filters.map((t, i) => {
          const I = [Boxes, ClipboardList, Hammer, Gamepad2, Eye, CheckCircle2][
            i
          ];
          return (
            <button
              className="paper"
              key={t}
              aria-pressed={t === tab}
              onClick={() => set(t)}
            >
              <I />
              <strong>{count(t)}</strong>
              <span>{t}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <small>Counts overlap. In-game assets can still need review.</small>
        <details className="guide">
          <summary>
            <HelpCircle /> How it works
          </summary>
          <section>
            <h3>How to use your Asset Library</h3>
            <p>
              Add an asset with just a name. Drop in your reference artwork.
              Download a reference or ZIP for Tripo and save the finished model
              in Art. Use Review file associations to connect it.
            </p>
            <p>
              After integration, test with F5. Add screenshots, compare them and
              approve the appearance or request changes.
            </p>
            <p>
              <b>Art</b> keeps your original artwork, references and models.{" "}
              <b>Game</b> holds playable Godot files. <b>Studio</b> keeps the
              catalogue, plans and history. Back up Art separately.
            </p>
            <p>
              The Planning list holds earlier ideas that haven't entered
              production.
            </p>
          </section>
        </details>
        <FileCheck {...props} />
      </div>
      <div className="filters assetFilters">
        <div className="search">
          <Search />
          <input
            type="search"
            placeholder="Search assets…"
            aria-label="Search assets"
            value={term}
            onChange={(e) => type(e.target.value)}
          />
        </div>
        <select
          aria-label="Sort assets"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {sorts.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          className="outlineBtn"
          onClick={() => {
            toggle(!list);
            localStorage.assetView = list ? "gallery" : "list";
          }}
        >
          {list ? (
            <>
              <LayoutGrid />
              Gallery
            </>
          ) : (
            <>
              <List />
              List
            </>
          )}
        </button>
        <button className="link" onClick={clear}>
          Clear filters
        </button>
      </div>
      <div className="shelves">
        <div className="shelf">
          <h3>Categories</h3>
          {["", ...choices(records)].map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => choose(c)}>
              {c ? <Icon category={c} /> : <Boxes />}
              {c || "All categories"}
              <small>
                {c
                  ? group.filter((r) => categoryOf(r) === c).length
                  : group.length}
              </small>
            </button>
          ))}
        </div>
        <div className="min-w-0">
          <select
            className="mobileCategories"
            aria-label="Filter category"
            value={cat}
            onChange={(e) => choose(e.target.value)}
          >
            {["", ...choices(records)].map((c) => (
              <option key={c} value={c}>
                {c || "All categories"} ·{" "}
                {group.filter((r) => !c || categoryOf(r) === c).length}
              </option>
            ))}
          </select>
          <div className="tabs mb-4">
            {["Recently added", "Planning list", "Needs attention"].map((t) => (
              <button
                aria-pressed={tab === t}
                key={t}
                onClick={() => {
                  set(tab === t ? "All assets" : t);
                  if (t === "Recently added") order(sorts[0]);
                }}
              >
                {t} · {count(t)}
              </button>
            ))}
          </div>
          {tab === "Recently added" && (
            <p className="mb-4">
              Newest library additions, ordered by when they were catalogued.
            </p>
          )}
          {tab === "Planning list" && (
            <p className="mb-4">
              These are things we previously discussed creating for the game.
              Some may still be useful, while others may no longer be needed.
            </p>
          )}
          {tab === "Awaiting review" && (
            <p className="mb-4">
              Open an asset to compare images, approve its appearance or request
              changes.
            </p>
          )}
          {message && <p role="status">{message}</p>}
          <div className={list ? "assetList" : "gallery"}>
            {filtered.slice(0, limit).map((r) => {
              const variants = r.variantGroup
                ? records.filter(
                    (b) => b.variantGroup === r.variantGroup && b.id !== r.id,
                  ).length
                : 0;
              return (
                <button
                  className="paper tile"
                  key={r.id}
                  onClick={() => open(r)}
                >
                  <Cover r={r} catalog={catalog} />
                  <span className="tileInfo">
                    <small>{categoryOf(r)}</small>
                    <h3>{nameOf(r)}</h3>
                    <span className="flex flex-wrap gap-2 items-center">
                      <span className="badge" data-state={main(r)}>
                        {main(r)}
                      </span>
                      {r.preferred && <small>Preferred</small>}
                      {!!variants && <small>+{variants} related</small>}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {filtered.length > limit && (
            <button
              className="outlineBtn mt-4"
              onClick={() => more(limit + 60)}
            >
              Show more
            </button>
          )}
          {!filtered.length && (
            <section className="stack">
              <h3>
                {tab === "Needs attention"
                  ? "No flagged issues"
                  : "Nothing here yet"}
              </h3>
              <p>
                {cat || tab} · Try another filter or add an asset with just a
                name.
              </p>
              <button
                className="link"
                onClick={() =>
                  edit({ ...blank("asset"), assetCategory: cat || "Other" })
                }
              >
                Add asset
              </button>
            </section>
          )}
        </div>
      </div>
      {scan && <Discover {...props} close={close} notice={notice} />}
    </div>
  );
}
