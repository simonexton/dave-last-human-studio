import { useState, ReactNode } from "react";
import {
  Ellipsis,
  Lightbulb,
  List,
  LayoutGrid,
  Pencil,
  Plus,
  Check,
} from "lucide-react";
import {
  Row,
  blank,
  agreed,
  category,
  categories,
  confirmApproval,
  related,
  searchable,
  status,
  taskFor,
  label,
} from "./model";
import { Reader, Tabs } from "./parts";

type Actions = {
  rows: Row[];
  edit: (r: Row) => void;
  open: (r: Row | string) => void;
  save: (rows: Row[]) => Promise<void>;
};
function when(r: Row, updated = true) {
  return (
    (updated
      ? r.updated || r.created || r.date
      : r.created || r.date || r.updated) || ""
  );
}
function friendly(value: string) {
  return isNaN(Date.parse(value))
    ? "Date unknown"
    : new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}
function sorted(rows: Row[], sort: string) {
  return rows
    .filter((r) => r.kind === "idea" && !r.archived)
    .sort((a, b) =>
      sort === "Alphabetical"
        ? a.title.localeCompare(b.title)
        : when(b, sort === "Recently updated").localeCompare(
            when(a, sort === "Recently updated"),
          ),
    );
}
export function Recent({
  rows,
  open,
  edit,
  all,
}: Actions & { all: () => void }) {
  return (
    <section className="recent">
      <div className="heading">
        <Lightbulb />
        <h2>Recent ideas</h2>
      </div>
      {sorted(rows, "Recently updated")
        .filter((r) => when(r))
        .slice(0, 5)
        .map((r) => (
          <button className="row" key={r.id} onClick={() => open(r)}>
            <Lightbulb />
            <span className="truncate">
              {r.title}
              <small className="block">
                {category(r)} · {status(r, rows)}
              </small>
            </span>
          </button>
        ))}
      <div className="flex flex-wrap gap-4 mt-3">
        <button className="link" onClick={all}>
          View all ideas
        </button>
        <button className="link" onClick={() => edit(blank("idea"))}>
          <Plus />
          Capture idea
        </button>
      </div>
    </section>
  );
}
function ActionsFor({
  r,
  rows,
  edit,
  open,
  save,
  compact = false,
}: Actions & { r: Row; compact?: boolean }) {
  const task = taskFor(r, rows),
    state = status(r, rows);
  const inactive = ["rejected", "superseded", "historical"].includes(
    r.decision,
  );
  const change = (patch: Partial<Row>) => save([{ ...r, ...patch }]);
  if (r.archived)
    return (
      <button
        className="primary self-start"
        onClick={() => change({ archived: false })}
      >
        Restore
      </button>
    );
  const core = (
    <>
      <button className={compact ? "" : "primary"} onClick={() => edit(r)}>
        <Pencil />
        Edit
      </button>
      {state === "New idea" && (
        <button
          className="outlineBtn"
          title="Keep this idea for further creative exploration."
          onClick={() => change({ ideaStage: "exploring" })}
        >
          Develop idea
        </button>
      )}
      {!inactive && !agreed(r) && state !== "Parked" && (
        <button
          className="outlineBtn"
          title="Agree that this idea should be included in the game."
          onClick={() => {
            if (confirmApproval(r)) change({ decision: "approved" });
          }}
        >
          <Check />
          Approve idea
        </button>
      )}
    </>
  );
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {!compact && core}
      <details
        className="ideaMenu"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget))
            e.currentTarget.open = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.currentTarget.open = false;
            e.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary
          aria-label={compact ? "Actions for " + r.title : "More options"}
        >
          <Ellipsis />
          {!compact && "More options"}
        </summary>
        <div
          className="paper"
          onClick={(e) => {
            e.currentTarget.closest("details")!.open = false;
          }}
        >
          {compact && core}
          {task
            ? compact && (
                <button onClick={() => open(task)}>
                  Open task{task.archived ? " (archived)" : ""}
                </button>
              )
            : !inactive &&
              state !== "Parked" && (
                <button
                  aria-label="Add to roadmap"
                  onClick={() =>
                    edit({
                      ...blank("task"),
                      title: r.title,
                      body: r.body,
                      links: [r.id],
                      workflow: "planned",
                      source: "Simon — Roadmap",
                    })
                  }
                >
                  Add to roadmap
                  <small>Create a production task for this idea.</small>
                </button>
              )}
          {state === "Parked" || state === "Exploring" ? (
            <button onClick={() => change({ ideaStage: "new" })}>
              Return to ideas
            </button>
          ) : null}
          {!inactive && state !== "Parked" && (
            <button
              aria-label="Park for later"
              onClick={() => change({ ideaStage: "parked" })}
            >
              Park for later
              <small>Keep this idea available for another time.</small>
            </button>
          )}
          <button onClick={() => change({ archived: true })}>Archive</button>
        </div>
      </details>
      {!compact && task && (
        <button className="link" onClick={() => open(task)}>
          Open task
        </button>
      )}
    </div>
  );
}
export function Ideas(props: Actions) {
  const { rows, open } = props;
  const [tab, select] = useState("All ideas"),
    [filter, setFilter] = useState(""),
    [term, search] = useState(""),
    [sort, order] = useState("Recently added"),
    [list, toggle] = useState(
      () => localStorage.getItem("ideaView") === "list",
    );
  const found = sorted(rows, sort).filter(
    (r) =>
      (!filter || category(r) === filter) &&
      (tab === "All ideas" ||
        status(r, rows) === (tab === "New ideas" ? "New idea" : tab)) &&
      (!term.trim() || searchable(r, rows).includes(term.trim().toLowerCase())),
  );
  return (
    <>
      <Tabs
        items={[
          "All ideas",
          "New ideas",
          "Exploring",
          "Approved",
          "Planned",
          "Parked",
        ]}
        value={tab}
        set={select}
      />
      <div className="filters ideasTools">
        <input
          type="search"
          aria-label="Search ideas"
          placeholder="Search ideas…"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter by category"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {categories(rows).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Sort ideas"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Recently added", "Recently updated", "Alphabetical"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          className="outlineBtn"
          onClick={() => {
            localStorage.setItem("ideaView", list ? "cards" : "list");
            toggle(!list);
          }}
        >
          {list ? (
            <>
              <LayoutGrid />
              Cards
            </>
          ) : (
            <>
              <List />
              List
            </>
          )}
        </button>
      </div>
      {!found.length && (
        <section>
          No ideas here yet. Even the smallest idea could become something
          brilliant.
        </section>
      )}
      <div className={list ? "stack compactIdeas" : "cards"}>
        {found.map((r) => (
          <div key={r.id} className="paper ideaTile">
            <ActionsFor {...props} r={r} compact />
            <button className="entry w-full h-full" onClick={() => open(r)}>
              <div className="flex gap-2 flex-wrap items-center pr-7">
                <span className="eyebrow">{category(r)}</span>
                <span className="badge">{status(r, rows)}</span>
              </div>
              <h3>{r.title}</h3>
              {r.conflict && (
                <b className="text-orange-900">Needs your attention</b>
              )}
              <p className="line-clamp-2">
                {r.body
                  .replace(/!?\[([^\]]*)\]\([^)]+\)/g, "$1")
                  .replace(/^Studio [^•]+• working proposal\. /, "")
                  .replace(/[*#|>`]/g, "")}
              </p>
              <div className="flex gap-1 flex-wrap mt-3">
                {rows
                  .filter(
                    (b) =>
                      ["character", "location"].includes(b.kind) &&
                      related(b, r),
                  )
                  .map((b) => (
                    <span className="chip" key={b.id}>
                      {b.title}
                    </span>
                  ))}
              </div>
              <small>
                {r.updated ? "Updated " : ""}
                {friendly(when(r))}
              </small>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
export function Attention({ r, edit }: { r: Row; edit: (r: Row) => void }) {
  return r.conflict ? (
    <div className="warning">
      <b>Needs your attention</b>
      <p>
        This record has been flagged because it may contradict another design
        decision.
      </p>
      {r.id === "question-review" && (
        <p>
          Older notes and later reviews disagree about Nigel’s movement and
          seating. Check the evidence below.
        </p>
      )}
      <button className="link" onClick={() => edit(r)}>
        Review flag in Advanced options
      </button>
    </div>
  ) : null;
}
export function IdeaDetail({
  r,
  sources,
  refs,
  ...props
}: Actions & {
  r: Row;
  sources: string[];
  refs: (ids: string[]) => ReactNode;
}) {
  const { rows, open, edit } = props;
  const linked = rows.filter((b) => related(b, r));
  function group(title: string, items: Row[]) {
    return items.length ? (
      <div>
        <h3 className="mb-2">{title}</h3>
        {refs(items.map((b) => b.id))}
      </div>
    ) : null;
  }
  const task = taskFor(r, rows);
  const {
    id,
    title,
    body,
    links,
    requires,
    source,
    kind,
    decision,
    workflow,
    created,
    updated,
    ideaCategory,
    ...extra
  } = r;
  return (
    <section className="reading stack">
      <div>
        <h1>{title}</h1>
        <p className="mt-2">
          {category(r)} · {r.archived ? "Archived" : status(r, rows)}
        </p>
      </div>
      <Attention r={r} edit={edit} />
      {body && <Reader body={body} sources={sources} open={open} />}
      <ActionsFor {...props} r={r} />
      {task && (
        <p>
          Roadmap · {task.title} ·{" "}
          {task.archived ? "Archived" : label(task.workflow)} · Creative
          approval · {label(decision)}
        </p>
      )}
      {group(
        "Related characters",
        linked.filter((b) => b.kind === "character"),
      )}
      {group(
        "Locations",
        linked.filter((b) => b.kind === "location"),
      )}
      {group(
        "Other related records",
        linked.filter(
          (b) =>
            links.includes(b.id) && !["character", "location"].includes(b.kind),
        ),
      )}
      <small>
        {[
          created && "Created " + friendly(created),
          updated && "Updated " + friendly(updated),
        ]
          .filter(Boolean)
          .join(" · ") || "Date unknown"}
      </small>
      <details>
        <summary>Record details</summary>
        <div className="stack mt-4">
          <div>
            {id} · {label(kind)}
            <br />
            Creative approval · {label(decision)}
            <br />
            Development status · {label(workflow)}
          </div>
          {source && (
            <div>
              Source ·{" "}
              {sources.includes(source) ? (
                <button className="link" onClick={() => open(source)}>
                  {source}
                </button>
              ) : (
                source
              )}
            </div>
          )}
          {!!requires?.length && <div>Prerequisites{refs(requires)}</div>}
          {group(
            "Referenced by",
            rows.filter(
              (b) =>
                b.links.includes(id) ||
                b.nextAction === id ||
                b.supersedes === id,
            ),
          )}
          {group(
            "Required by",
            rows.filter((b) => b.requires?.includes(id)),
          )}
          {!!Object.keys(extra).length && (
            <pre>{JSON.stringify(extra, null, 2)}</pre>
          )}
        </div>
      </details>
    </section>
  );
}
