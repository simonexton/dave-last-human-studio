import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  PanelLeft,
  ChevronRight,
  ArrowRight,
  Search,
  Plus,
  Sun,
  Columns3,
  BookOpen,
  Map,
  Drama,
  Puzzle,
  Boxes,
  Archive,
  NotebookPen,
  ScrollText,
  MapPin,
  CalendarDays,
  Pause,
  ArrowUpRight,
  Flag,
  History,
  HelpCircle,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Check,
  LockKeyhole,
  Pencil,
  ArrowLeft,
  Target,
  Feather,
  X,
  FolderOpen,
  FileText,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/lora";
import "./style.css";
import {
  State,
  Row,
  blank,
  art,
  src,
  request,
  related,
  label,
  fields,
  kinds,
  decisions,
  flows,
} from "./model";
import {
  Badge,
  Reader,
  Modal,
  Select,
  Editor,
  Board,
  Handoff,
  Tabs,
  World,
} from "./parts";

const groups = [
  ["Workspace", "Today", "Board", "Decisions"],
  ["Design", "Game bible", "Story & cast", "World", "Puzzles", "Assets"],
  ["Library", "All records", "Archive", "Handoff"],
];
const icons = [
  Sun,
  Columns3,
  ScrollText,
  BookOpen,
  Drama,
  Map,
  Puzzle,
  Boxes,
  FolderOpen,
  Archive,
  NotebookPen,
];
const nav = groups.flatMap((g) => g.slice(1));
const storyTabs = [
  "Chapters",
  "Characters",
  "Clues",
  "British humour",
  "Questions",
  "Ideas",
];
const date = (v = new Date()) =>
  v.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const short = (s: string) =>
  s.split("/").pop()?.replace(/\.md$/, "").replaceAll("_", " ");
function App() {
  const [data, setData] = useState<State>(),
    [error, report] = useState(""),
    [menu, setMenu] = useState(false),
    [draft, edit] = useState<Row>(),
    [spoilers, toggle] = useState(true);
  const [page, setPage] = useState("Today"),
    [trail, setTrail] = useState<string[]>([]),
    [doc, setDoc] = useState(""),
    [tab, setTab] = useState(""),
    [query, search] = useState(""),
    [kind, K] = useState(""),
    [district, D] = useState(""),
    [decision, C] = useState(""),
    [workflow, W] = useState("");
  const [checks, check] = useState<Record<string, string[]>>({});
  const input = useRef<HTMLInputElement>(null);
  async function refresh() {
    setData(await request("state"));
    check({});
  }
  useEffect(() => {
    refresh().catch((e) => report(String(e)));
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const current = trail.at(-1);
  useEffect(() => {
    window.scrollTo(0, 0);
    setDoc("");
    if (current?.startsWith("archive/")) {
      const ctrl = new AbortController();
      if (!current.endsWith(".png"))
        fetch(src(current), { signal: ctrl.signal })
          .then((r) => r.text())
          .then(setDoc)
          .catch((e) => {
            if (!ctrl.signal.aborted) report(String(e));
          });
      return () => ctrl.abort();
    }
  }, [current, page]);
  if (!data) return <p className="p-10">{error || "Opening Studio…"}</p>;
  const { records, sources, version } = data;
  const by = (id: string) => records.find((r) => r.id === id);
  const live = records.filter((r) => !r.archived);
  const of = (kind: string) => live.filter((r) => r.kind === kind);
  const record = current && by(current);
  const open = (v: Row | string) => {
    setTrail((t) => [...t, typeof v === "string" ? v : v.id]);
    setMenu(false);
  };
  function go(p: string, t = "") {
    setTrail([]);
    setPage(p);
    setTab(t);
    search("");
    K(p === "Board" ? "task" : "");
    C("");
    D("");
    W("");
    setMenu(false);
  }
  async function save(rows: Row[], create = false) {
    try {
      await request(create ? "create" : "save", { rows, version });
      await refresh();
      edit(undefined);
      report("");
      if (create) open(rows[0]);
    } catch (e) {
      report(String(e));
    }
  }
  const question = live
    .filter((r) => r.conflict || r.decision === "open")
    .sort((a, b) => Number(!!b.conflict) - Number(!!a.conflict));
  const latest = of("session").sort(
    (a, b) =>
      String(b.date).localeCompare(String(a.date)) ||
      String(b.updated).localeCompare(String(a.updated)),
  )[0];
  const focus = of("task").find((r) => r.workflow === "active");
  const next =
    live.find((r) => r.id === latest?.nextAction) ??
    of("task").find((r) => r.workflow === "planned");
  const trees = live.find((r) => r.id === "trees" && r.workflow === "paused");
  const filtered = live.filter(
    (r) =>
      (!kind || kind === r.kind) &&
      (!district || r.id === district || related(r, by(district)!)) &&
      (!decision || decision === r.decision) &&
      (!workflow || workflow === r.workflow) &&
      JSON.stringify(r).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const filter = (
    <div className="filters">
      <SlidersHorizontal />
      <Select
        name="District"
        empty="All districts"
        items={of("location")}
        value={district}
        onChange={D}
      />
      <Select
        name="Kind filter"
        empty="All kinds"
        items={kinds}
        value={kind}
        onChange={K}
      />
      <Select
        name="Decision filter"
        empty="All decisions"
        items={decisions}
        value={decision}
        onChange={C}
      />
      <Select
        name="Workflow filter"
        empty="All workflows"
        items={flows}
        value={workflow}
        onChange={W}
      />
      <button className="link" onClick={() => go(page)}>
        Reset
      </button>
    </div>
  );
  function refs(ids: string[]) {
    return (
      <div className="flex flex-wrap gap-2">
        {ids.map((id) => (
          <button key={id} className="chip" onClick={() => by(id) && open(id)}>
            {by(id)?.title ?? "Missing · " + id}
            {by(id)?.archived ? " (archived)" : ""}
            <ArrowUpRight />
          </button>
        ))}
      </div>
    );
  }
  function cards(list: Row[], linear = false) {
    return list.length ? (
      <div className={linear ? "stack" : "cards"}>
        {list.map((r) => (
          <button key={r.id} className="paper entry" onClick={() => open(r)}>
            {r.kind === "character" &&
              (r.portrait || ["dave", "nigel"].includes(r.id)) && (
                <span
                  className={"portrait " + r.id}
                  style={{
                    backgroundImage:
                      "url(" +
                      (r.portrait ? src(r.portrait) : art("01_village_green")) +
                      ")",
                  }}
                />
              )}
            <div className="flex gap-2 flex-wrap items-center">
              <span className="eyebrow">{r.kind}</span>
              <Badge v={r.decision} />
              {r.conflict && <Badge v="conflict" />}
            </div>
            <h3>{r.title}</h3>
            <p className="line-clamp-2">{r.body.replace(/[*#|>\x60]/g, "")}</p>
            {r.kind === "asset" && <small>{asset(r)}</small>}
            {r.kind === "puzzle" && (
              <small>
                {r.links
                  .filter((id) =>
                    ["location", "chapter"].includes(by(id)?.kind ?? ""),
                  )
                  .map((id) => by(id)?.title)
                  .join(" · ")}
                <br />
                Requires {r.requires?.join(", ") || "—"}
              </small>
            )}
            {r.kind === "decision" && (
              <small>
                {String(r.author || "Author unrecorded")} ·{" "}
                {r.date || "Undated"} ·{" "}
                {String(r.rationale || "No rationale recorded")}
              </small>
            )}
          </button>
        ))}
      </div>
    ) : (
      <section>No matching records.</section>
    );
  }
  function asset(r: Row) {
    return [
      r.decision === "historical" ? "Historical checklist" : "",
      checks[r.id]
        ? "Art · " + checks[r.id][0]
        : r.artPath
          ? "Art path reported · unchecked"
          : "No Art path",
      checks[r.id]
        ? "Game · " + checks[r.id][1]
        : r.gamePath
          ? "Game path reported · unchecked"
          : "No Game path",
      r.inEngine ? "In engine" : "",
      r.visuallyApproved ? "Visually approved" : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function documents(list: string[]) {
    return (
      <section className="divide-y divide-stone-200">
        {list.map((n) => (
          <button key={n} className="row" onClick={() => open(n)}>
            <FileText />
            {short(n)}
            <ChevronRight />
          </button>
        ))}
      </section>
    );
  }
  function detail(r: Row) {
    const backlinks = records.filter(
      (b) =>
        b.links.includes(r.id) ||
        b.supersedes === r.id ||
        b.nextAction === r.id,
    );
    const incoming = records.filter((b) => b.requires?.includes(r.id));
    return (
      <div className="reading stack">
        <section className="stack">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="eyebrow">
              {r.kind} / {r.id}
            </span>
            <Badge v={r.decision} />
            <Badge v={r.workflow} />
            {r.archived && <Badge v="archived" />}
          </div>
          <h1>{r.title}</h1>
          {r.conflict && <p className="warning">Conflict flagged for Simon</p>}
          <div className="flex gap-3">
            <button className="primary" onClick={() => edit(r)}>
              <Pencil />
              Edit
            </button>
            <button
              className="outlineBtn"
              onClick={() => save([{ ...r, archived: !r.archived }])}
            >
              <Archive />
              {r.archived ? "Restore" : "Archive"}
            </button>
          </div>
          {r.kind === "asset" && <b>{asset(r)}</b>}
          <Reader body={r.body} sources={sources} open={open} />
          {fields[r.kind]?.map((k) => (
            <div key={k}>
              <b>{label(k)} </b>
              {["nextAction", "supersedes"].includes(k) && r[k]
                ? refs([String(r[k])])
                : String(r[k] || "—")}
            </div>
          ))}
          {r.source && (
            <div>
              Source ·{" "}
              {sources.includes(r.source) ? (
                <button className="link" onClick={() => open(r.source!)}>
                  {r.source}
                </button>
              ) : (
                "Unavailable here · " + r.source
              )}
            </div>
          )}
          {r.updated && (
            <small>Updated {new Date(r.updated).toLocaleString("en-GB")}</small>
          )}
        </section>
        {r.kind === "location" && (
          <section className="stack">
            <h2>In this district</h2>
            {["character", "asset", "puzzle", "note", "idea"].map((k) => (
              <div key={k}>
                <b>{label(k)}s</b>
                {refs(
                  of(k)
                    .filter((a) => related(a, r))
                    .map((a) => a.id),
                )}
                {!of(k).some((a) => related(a, r)) && " · None linked"}
              </div>
            ))}
          </section>
        )}
        <section className="stack">
          <h2>Relationships</h2>
          <p>Starter links and prerequisites are provisional.</p>
          {Object.entries({
            Links: r.links,
            Backlinks: backlinks.map((b) => b.id),
            Requires: r.requires ?? [],
            "Required by": incoming.map((b) => b.id),
          }).map(([k, ids]) => (
            <div key={k}>
              <b>
                {k} · {ids.length}
              </b>
              {refs(ids)}
            </div>
          ))}
        </section>
      </div>
    );
  }
  function today() {
    return (
      <>
        <div
          className="hero"
          style={{ backgroundImage: "url(" + art("01_village_green") + ")" }}
        >
          <div>
            <div className="eyebrow">
              <CalendarDays />
              {date()}
            </div>
            <h1>Hello, Simon.</h1>
            <p>“Bit quiet this morning.”</p>
          </div>
          <button onClick={() => open("village-green")}>
            <MapPin />
            Village Green
          </button>
        </div>
        <div className="today">
          <div className="stack">
            <section className="focusCard">
              <div className="heading">
                <Target />
                <h2>Current focus</h2>
                {focus && <Badge v="active" />}
              </div>
              {focus ? (
                <button
                  className="text-left group w-full"
                  onClick={() => open(focus)}
                >
                  <h3>
                    {focus.title}
                    <ArrowUpRight className="inline ml-2" />
                  </h3>
                  <p>{focus.body}</p>
                </button>
              ) : (
                <p>No active task</p>
              )}
              {next && (
                <button className="next" onClick={() => open(next)}>
                  <span>
                    <span className="eyebrow">Next step</span>
                    {next.title}
                  </span>
                  <ArrowRight />
                </button>
              )}
            </section>
            {trees && (
              <button className="paper oak" onClick={() => open(trees)}>
                <span
                  style={{
                    backgroundImage: "url(" + art("05_vegetation") + ")",
                  }}
                />
                <div>
                  <div className="eyebrow">
                    <Pause />
                    Paused
                  </div>
                  <h3>{trees.title}</h3>
                </div>
                <ChevronRight />
              </button>
            )}
          </div>
          <div className="stack">
            <section className="questions">
              <div className="heading">
                <HelpCircle />
                <h2>Decisions needed</h2>
                <span>{question.length}</span>
              </div>
              {question.slice(0, 5).map((r) => (
                <button className="row" key={r.id} onClick={() => open(r)}>
                  <i />
                  {r.title}
                  <ChevronRight />
                </button>
              ))}
              <button
                className="link"
                onClick={() => go("Decisions", "Open questions")}
              >
                View all decisions <ArrowRight />
              </button>
            </section>
          </div>
          <section className="session">
            <div className="heading">
              <History />
              <h2>Last session</h2>
              <small>{latest?.date ?? "18 December 2026"}</small>
            </div>
            <button
              className="text-left"
              onClick={() => open(latest ?? "archive/SESSION.md")}
            >
              <h3>
                {latest?.title ?? "Recovered checkpoint"}{" "}
                <ArrowUpRight className="inline" />
              </h3>
              <p className="line-clamp-2">
                {latest?.body ??
                  "Simon paused the trees to build Dave Last Human Game Studio."}
              </p>
            </button>
          </section>
        </div>
      </>
    );
  }

  function content() {
    if (record) return detail(record);
    if (current)
      return (
        <section className="reading stack">
          <span className="eyebrow">Historical source</span>
          {!sources.includes(current) ? (
            "Source missing"
          ) : /\.(png|svg)$/.test(current) ? (
            <img src={src(current)} alt={current} />
          ) : current.endsWith(".md") ? (
            <Reader body={doc} path={current} sources={sources} open={open} />
          ) : (
            <pre>{doc}</pre>
          )}
        </section>
      );
    const tabs = (items: string[]) => (
      <Tabs items={items} value={tab || items[0]} set={setTab} />
    );
    switch (page) {
      case "Today":
        return today();
      case "Board":
        return (
          <>
            {filter}
            <Board rows={filtered} open={open} save={save} />
          </>
        );
      case "All records":
        return (
          <>
            {filter}
            {cards(filtered)}
          </>
        );
      case "World":
        return (
          <>
            <World rows={records} open={open} />
            {cards(of("location"))}
          </>
        );
      case "Decisions":
        return (
          <>
            {tabs([
              "Decision log",
              "Open questions",
              "Conflicts",
              "Mixed notes",
            ])}
            {cards(
              tab === "Open questions"
                ? question
                : tab === "Conflicts"
                  ? live.filter(
                      (r) =>
                        r.conflict ||
                        (r.supersedes &&
                          by(r.supersedes)?.decision === "approved"),
                    )
                  : tab === "Mixed notes"
                    ? live.filter((r) => r.decision === "mixed")
                    : of("decision"),
              true,
            )}
          </>
        );
      case "Game bible":
        return (
          <>
            {documents(
              sources.filter(
                (s) => s.startsWith("archive/docs/") && s.endsWith(".md"),
              ),
            )}
            <h2>Story notes</h2>
            {cards(of("story"))}
          </>
        );
      case "Story & cast":
        return (
          <>
            {tabs(storyTabs)}
            {!spoilers ? (
              <section>
                Story details hidden. Other pages and exports may contain
                spoilers.
              </section>
            ) : tab === "British humour" ? (
              <>
                {cards(of("idea").filter((r) => r.id.startsWith("detail-")))}
                {documents(["archive/docs/CHARACTERS.md"])}
              </>
            ) : tab === "Clues" ? (
              cards([...of("story"), ...of("puzzle").filter((r) => r.clues)])
            ) : tab === "Characters" ? (
              cards(of("character"))
            ) : tab === "Questions" ? (
              cards(of("question"))
            ) : tab === "Ideas" ? (
              cards(of("idea"))
            ) : (
              cards(
                of("chapter").sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
                true,
              )
            )}
          </>
        );
      case "Assets":
        return (
          <>
            {tabs([
              "All assets",
              "Historical checklist",
              "Proposed",
              "Paths reported",
              "Source present",
              "Missing files",
              "In engine",
              "Visually approved",
            ])}
            <div className="flex flex-wrap items-center gap-3">
              <button
                className="outlineBtn"
                onClick={() =>
                  request("assets")
                    .then(check)
                    .catch((e) => report(String(e)))
                }
              >
                Check Art & Game paths
              </button>
              <p>
                {Object.keys(checks).length
                  ? "Last check · file presence only"
                  : "External files unchecked. Checks are read-only."}
              </p>
            </div>
            {cards(
              of("asset").filter((r) =>
                tab === "Historical checklist"
                  ? r.decision === "historical"
                  : tab === "Proposed"
                    ? r.decision === "proposed"
                    : tab === "Source present"
                      ? checks[r.id]?.includes("Source present")
                      : tab === "Missing files"
                        ? checks[r.id]?.includes("Missing file")
                        : tab === "Paths reported"
                          ? r.artPath || r.gamePath
                          : tab === "In engine"
                            ? r.inEngine
                            : tab === "Visually approved"
                              ? r.visuallyApproved
                              : true,
              ),
            )}
          </>
        );
      case "Puzzles":
        return (
          <>
            <p>
              Links indicate associations. Only explicit prerequisites affect
              puzzle order.
            </p>
            {cards(of("puzzle"))}
          </>
        );
      case "Archive":
        return (
          <>
            {tabs(["Design sources", "History", "Artwork", "Archived records"])}
            {tab === "Archived records" ? (
              cards(records.filter((r) => r.archived))
            ) : tab === "Artwork" ? (
              <div className="cards">
                {sources
                  .filter((n) => n.endsWith(".png"))
                  .map((n) => (
                    <button
                      className="paper overflow-hidden"
                      key={n}
                      onClick={() => open(n)}
                    >
                      <img src={src(n)} />
                      {short(n)}
                    </button>
                  ))}
              </div>
            ) : (
              documents(
                sources.filter((n) =>
                  tab === "History"
                    ? n.includes("/history/")
                    : !n.includes("/history/") &&
                      !n.endsWith(".png") &&
                      !n.includes("concepts"),
                ),
              )
            )}
          </>
        );
      case "Handoff":
        return (
          <>
            <Handoff
              data={data!}
              report={report}
              refresh={refresh}
              create={edit}
            />
            {cards(of("session"))}
          </>
        );
    }
  }
  const add = (
    {
      Board: "task",
      Puzzles: "puzzle",
      Decisions: "decision",
      Assets: "asset",
      World: "location",
    } as Record<string, string>
  )[page];
  const alert = error && (
    <button className="warning" role="alert" onClick={() => report("")}>
      {error} ×
    </button>
  );
  return (
    <div className={"shell " + (menu ? "expanded" : "")}>
      <aside>
        <div className="brand">
          <svg
            viewBox="0 0 52 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <path d="M3 30Q7 8 28 8Q46 10 49 30M3 31Q18 24 40 40M19 30Q35 21 49 30M8 36Q17 34 28 43M32 33Q41 29 46 35" />
            <path d="M15 27V18L22 13L29 18V26M20 26V22H24V27M37 26V18L33 23H41L37 16" />
          </svg>
          <div>
            Dave Last Human<span>Game Studio</span>
          </div>
        </div>
        <nav>
          {groups.map(([title, ...items]) => (
            <div key={title}>
              <div className="eyebrow">{title}</div>
              {items.map((n) => {
                const Icon = icons[nav.indexOf(n)];
                return (
                  <button
                    key={n}
                    onClick={() => go(n)}
                    aria-current={page === n ? "page" : undefined}
                  >
                    <Icon />
                    {n}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="profile">
          <span>S</span>
          <div>
            Simon<small>Studio lead</small>
          </div>
          <LockKeyhole aria-label="Private" />
        </div>
      </aside>
      {menu && (
        <button
          className="shade"
          aria-label="Dismiss navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <main>
        <header>
          <button aria-label="Menu" onClick={() => setMenu(!menu)}>
            <PanelLeft />
          </button>
          <span>Studio</span>
          <ChevronRight />
          <b>{page}</b>
          <div className="search">
            <Search />
            <input
              ref={input}
              placeholder="Search studio…"
              aria-label="Search studio"
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                if (page !== "All records" || current) go("All records");
                search(v);
              }}
            />
            {query ? (
              <button onClick={() => search("")}>
                <X />
              </button>
            ) : (
              <kbd>Ctrl K</kbd>
            )}
          </div>
          <button
            className="primary"
            aria-label="Quick capture"
            onClick={() => edit(blank("idea"))}
          >
            <Plus />
            <span>Quick capture</span>
          </button>
        </header>
        <div className="wrap stack">
          {data.warning && <p className="warning">{data.warning}</p>}
          {!draft && alert}
          {current ? (
            <button
              className="link self-start"
              onClick={() => setTrail((t) => t.slice(0, -1))}
            >
              <ArrowLeft />
              Back
            </button>
          ) : (
            page !== "Today" && (
              <div
                className={
                  "pageTitle " +
                  (["Story & cast", "Game bible", "Assets", "Puzzles"].includes(
                    page,
                  )
                    ? "illustrated"
                    : "")
                }
                style={
                  ["Story & cast", "Game bible", "Assets", "Puzzles"].includes(
                    page,
                  )
                    ? {
                        backgroundImage:
                          "linear-gradient(90deg,#123938 10%,#123938c9 24%,transparent 68%),url(" +
                          art(
                            page === "Story & cast"
                              ? "02_campsite"
                              : page === "Game bible"
                                ? "03_cottages"
                                : page === "Assets"
                                  ? "06_boundaries"
                                  : "04_high_street",
                          ) +
                          ")",
                      }
                    : {}
                }
              >
                <h1>{page}</h1>
                {add && (
                  <button
                    className="outlineBtn"
                    onClick={() => edit(blank(add))}
                  >
                    <Plus />
                    New {add}
                  </button>
                )}
                {page === "Story & cast" && (
                  <button
                    className="outlineBtn"
                    onClick={() => toggle(!spoilers)}
                  >
                    {spoilers ? <Eye /> : <EyeOff />}Spoilers{" "}
                    {spoilers ? "on" : "off"}
                  </button>
                )}
              </div>
            )
          )}
          {content()}
        </div>
      </main>
      {draft && (
        <Modal
          close={() => {
            edit(undefined);
            report("");
          }}
        >
          {alert}
          <Editor
            initial={draft}
            data={data}
            submit={(r) => save([r], !draft.id)}
          />
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
