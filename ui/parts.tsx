import { useEffect, useRef, useState, ReactNode } from "react";
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from "@dnd-kit/core";
import {
  X,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Save,
  Plus,
  ArchiveRestore,
  Download,
} from "lucide-react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import {
  Row,
  State,
  art,
  src,
  fields,
  decisions,
  flows,
  kinds,
  label,
  blank,
  request,
  related,
} from "./model";

export function Select({
  name,
  value,
  items,
  onChange,
  empty,
}: {
  name: string;
  value: string;
  items: (string | Row)[];
  onChange: (v: string) => void;
  empty?: string;
}) {
  return (
    <select
      aria-label={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {empty && <option value="">{empty}</option>}
      {items.map((x) =>
        typeof x === "string" ? (
          <option key={x} value={x}>
            {label(x)}
          </option>
        ) : (
          <option key={x.id} value={x.id}>
            {x.title} · {x.id}
          </option>
        ),
      )}
    </select>
  );
}
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
export function Badge({ v }: { v: string }) {
  return (
    <span className={"badge " + v}>
      {v === "mixed" ? "Mixed notes" : label(v)}
    </span>
  );
}
export function Reader({
  body,
  path = "archive/docs/index.md",
  sources,
  open,
}: {
  body: string;
  path?: string;
  sources: string[];
  open: (s: string) => void;
}) {
  function resolve(href = "") {
    const target = new URL(path, location.origin);
    try {
      const u = new URL(href, target);
      const n = decodeURIComponent(u.pathname.slice(1));
      if (u.origin === location.origin && sources.includes(n)) return n;
    } catch {}
    return "";
  }
  return (
    <article>
      <Markdown
        skipHtml
        remarkPlugins={[gfm]}
        components={{
          a: ({ href, children }) =>
            resolve(href) ? (
              <button className="link" onClick={() => open(resolve(href))}>
                {children}
              </button>
            ) : (
              <span>{children} (unavailable)</span>
            ),
          img: ({ src: s, alt }) =>
            resolve(String(s)) ? (
              <img alt={alt} src={src(resolve(String(s)))} />
            ) : (
              <span>{alt} · Missing image</span>
            ),
        }}
      >
        {body}
      </Markdown>
    </article>
  );
}
export function Editor({
  initial,
  data,
  submit,
}: {
  initial: Row;
  data: State;
  submit: (r: Row) => void;
}) {
  const [r, set] = useState(initial),
    [preview, toggle] = useState(false);
  const update = (k: string, v: unknown) => set({ ...r, [k]: v });
  const others = data.records.filter((b) => b.id !== r.id);
  function multi(k: "links" | "requires") {
    const ids = r[k] ?? [];
    return (
      <div>
        <b>{k === "links" ? "Related records" : "Prerequisites"}</b>
        <div className="flex flex-wrap gap-1 my-2">
          {ids.map((id) => (
            <button
              className="chip"
              key={id}
              onClick={() =>
                update(
                  k,
                  ids.filter((x) => x !== id),
                )
              }
            >
              {others.find((x) => x.id === id)?.title ?? id} <X size={13} />
            </button>
          ))}
        </div>
        <Select
          name={k}
          items={others.filter((x) => !ids.includes(x.id) && !x.archived)}
          empty={k === "links" ? "Add link…" : "Add prerequisite…"}
          value=""
          onChange={(id) => id && update(k, [...ids, id])}
        />
      </div>
    );
  }
  function input(k: string) {
    const value = String(r[k] ?? "");
    return (
      <label key={k}>
        {label(k)}
        {k === "nextAction" || k === "supersedes" ? (
          <Select
            name={k}
            items={others.filter(
              (x) =>
                !x.archived && (k === "nextAction" || x.kind === "decision"),
            )}
            empty="None"
            value={value}
            onChange={(v) => update(k, v)}
          />
        ) : k === "portrait" ? (
          <Select
            name={k}
            items={data.sources.filter((n) => n.endsWith(".png"))}
            value={value}
            empty="No portrait"
            onChange={(v) => update(k, v)}
          />
        ) : (
          <input
            list={k === "source" ? "sources" : undefined}
            type={k === "order" ? "number" : k === "date" ? "date" : "text"}
            value={value}
            onChange={(e) =>
              update(k, k === "order" ? Number(e.target.value) : e.target.value)
            }
          />
        )}
      </label>
    );
  }
  return (
    <div className="stack">
      <h2>
        {initial.id
          ? "Edit " + initial.id
          : initial.kind === "session"
            ? "Session closeout"
            : "Quick capture"}
      </h2>
      <div className="grid sm:grid-cols-3 gap-3">
        <label>
          Kind
          <Select
            name="Kind"
            items={kinds}
            value={r.kind}
            onChange={(kind) =>
              set(
                initial.id
                  ? { ...r, kind }
                  : {
                      ...blank(kind),
                      title: r.title,
                      body: r.body,
                      links: r.links,
                    },
              )
            }
          />
        </label>
        <label>
          Decision
          <Select
            name="Decision"
            items={decisions}
            value={r.decision}
            onChange={(v) => update("decision", v)}
          />
        </label>
        <label>
          Workflow
          <Select
            name="Workflow"
            items={flows}
            value={r.workflow}
            onChange={(v) => update("workflow", v)}
          />
        </label>
      </div>
      <label>
        Title
        <input
          autoFocus
          value={r.title}
          onChange={(e) => update("title", e.target.value)}
        />
      </label>
      <div>
        <button className="link float-right" onClick={() => toggle(!preview)}>
          {preview ? "Write" : "Preview"}
        </button>
        <b>Markdown</b>
        {preview ? (
          <Reader body={r.body} sources={data.sources} open={() => {}} />
        ) : (
          <textarea
            aria-label="Markdown"
            rows={7}
            value={r.body}
            onChange={(e) => update("body", e.target.value)}
          />
        )}
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {fields[r.kind]?.map(input)}
        {multi("links")}
        {multi("requires")}
        {input("source")}
        <datalist id="sources">
          {data.sources.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </datalist>
        {[
          "conflict",
          ...(r.kind === "asset" ? ["inEngine", "visuallyApproved"] : []),
        ].map((k) => (
          <label key={k} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!r[k]}
              onChange={(e) => update(k, e.target.checked)}
            />
            {k === "conflict" ? "Flag conflict for Simon" : label(k)}
          </label>
        ))}
      </div>
      <button
        className="primary self-start"
        disabled={!r.title.trim()}
        onClick={() =>
          submit({
            ...r,
            id:
              r.id ||
              (r.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .slice(0, 55) || r.kind) +
                "-" +
                crypto.randomUUID().slice(0, 8),
          })
        }
      >
        <Save />
        Save record
      </button>
    </div>
  );
}
type View = { rows: Row[]; open: (r: Row) => void };
function Card({
  r,
  open,
  move,
}: {
  r: Row;
  open: View["open"];
  move: (r: Row, to: string, delta?: number) => void;
}) {
  const d = useDraggable({ id: r.id });
  const drop = useDroppable({ id: "before-" + r.id });
  return (
    <div ref={drop.setNodeRef} className={drop.isOver ? "over" : ""}>
      <section
        ref={d.setNodeRef}
        style={
          d.transform
            ? {
                transform:
                  "translate(" + d.transform.x + "px," + d.transform.y + "px)",
                position: "relative",
                zIndex: 2,
              }
            : undefined
        }
      >
        <button
          aria-label={"Drag " + r.title}
          className="float-right touch-none cursor-grab"
          {...d.listeners}
          {...d.attributes}
        >
          <GripVertical />
        </button>
        <Badge v={r.decision} />
        <button
          className="block my-3 text-left font-bold"
          onClick={() => open(r)}
        >
          {r.title}
        </button>
        <div className="flex items-center">
          <Select
            name={"Move " + r.title}
            items={flows}
            value={r.workflow}
            onChange={(s) => move(r, s)}
          />
          {[-1, 1].map((i) => (
            <button
              key={i}
              aria-label={i < 0 ? "Move up" : "Move down"}
              onClick={() => move(r, r.workflow, i)}
            >
              {i < 0 ? <ArrowUp /> : <ArrowDown />}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
function Lane({ flow, children }: { flow: string; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: flow });
  return (
    <div ref={setNodeRef} className={"lane " + (isOver ? "over" : "")}>
      <Badge v={flow} />
      {children}
    </div>
  );
}
export function Board({
  rows,
  open,
  save,
}: { save: (rows: Row[]) => void } & View) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  function lane(s: string) {
    return rows
      .filter((r) => r.workflow === s)
      .sort((a, b) => (a.boardOrder ?? 0) - (b.boardOrder ?? 0));
  }
  function move(r: Row, to: string, delta?: number) {
    const target = to.startsWith("before-")
      ? rows.find((a) => a.id === to.slice(7))
      : null;
    if (target === r) return;
    const workflow = target?.workflow ?? to;
    const list = lane(workflow),
      index = list.indexOf(r);
    if (index >= 0) list.splice(index, 1);
    list.splice(
      delta
        ? Math.max(0, index + delta)
        : target
          ? list.indexOf(target)
          : list.length,
      0,
      { ...r, workflow },
    );
    save(list.map((a, boardOrder) => ({ ...a, boardOrder })));
  }
  return (
    <DndContext
      collisionDetection={(args) =>
        pointerWithin(args).sort(
          (a, b) =>
            Number(String(b.id).startsWith("before-")) -
            Number(String(a.id).startsWith("before-")),
        )
      }
      sensors={sensors}
      onDragEnd={({ active, over }) => {
        if (over)
          move(
            rows.find((r) => r.id === active.id)!,
            String(over.id),
          );
      }}
    >
      <div className="board">
        {flows
          .filter((s) => s !== "unverified" || lane(s).length)
          .map((s) => (
            <Lane flow={s} key={s}>
              {lane(s).map((r) => (
                <Card key={r.id} r={r} move={move} open={open} />
              ))}
            </Lane>
          ))}
      </div>
    </DndContext>
  );
}
export function World({ rows, open }: View) {
  const [mode, set] = useState("Routes"),
    [map, setMap] = useState<{
      bounds_xz: number[][];
      anchors: Record<string, number[]>;
      routes: Record<string, number[][]>;
    }>();
  useEffect(() => {
    fetch(src("archive/docs/VALLEY_ROUTES.json"))
      .then((r) => r.json())
      .then(setMap);
  }, []);
  if (!map) return <p>Loading routes…</p>;
  const [[x, z], [x2, z2]] = map.bounds_xz;
  const point = ([a, , b]: number[]) => [
    ((a - x) / (x2 - x)) * 1000,
    ((b - z) / (z2 - z)) * 800,
  ];
  return (
    <>
      <Tabs
        items={["Routes", "Valley plan", "Visitor illustration"]}
        value={mode}
        set={set}
      />
      <section>
        <h3>
          {mode === "Visitor illustration"
            ? "Visitor illustration · atmosphere only"
            : "Working layout B · " + mode}
        </h3>
        {mode === "Routes" ? (
          <svg className="map" viewBox="0 90 1000 580">
            {Object.entries(map.routes).map(([key, path]) => (
              <polyline
                key={key}
                points={path.map((p) => point(p).join(",")).join(" ")}
                fill="none"
                stroke="#b18a4c"
                strokeWidth="5"
                strokeDasharray="10 5"
              />
            ))}
            {Object.entries(map.anchors).map(([name, p]) => {
              const [a, b] = point(p),
                r = rows.find(
                  (r) => r.id === name.toLowerCase().replaceAll(" ", "-"),
                );
              return (
                <g
                  key={name}
                  tabIndex={0}
                  role="button"
                  aria-label={name}
                  onClick={() => r && open(r)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && r) open(r);
                  }}
                  transform={"translate(" + a + " " + b + ")"}
                >
                  <circle r="12" />
                  <text
                    y={name === "High Street" ? -23 : 39}
                    textAnchor="middle"
                  >
                    {name}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <a
            href={src(
              "archive/docs/" +
                (mode === "Valley plan" ? "VALLEY_PLAN" : "MUDDLECOMBE") +
                ".png",
            )}
            target="_blank"
          >
            <img
              src={src(
                "archive/docs/" +
                  (mode === "Valley plan" ? "VALLEY_PLAN" : "MUDDLECOMBE") +
                  ".png",
              )}
            />
          </a>
        )}
      </section>
    </>
  );
}
export function Tabs({
  items,
  value,
  set,
}: {
  items: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {items.map((s) => (
        <button key={s} aria-pressed={s === value} onClick={() => set(s)}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function Handoff({
  data,
  refresh,
  create,
  report,
}: {
  data: State;
  refresh: () => Promise<void>;
  create: (r: Row) => void;
  report: (s: string) => void;
}) {
  const [problem, fail] = useState("");
  const [text, set] = useState(""),
    [preview, show] = useState<{
      after: Row[];
      payload: object;
      action: string;
    }>();
  async function review(file?: File) {
    try {
      fail("");
      show(undefined);
      const action = file ? "restore" : "import";
      const input = file
        ? {
            zip: await new Promise<string>((resolve, reject) => {
              const f = new FileReader();
              f.onload = () => resolve(String(f.result).split(",")[1]);
              f.onerror = reject;
              f.readAsDataURL(file);
            }),
          }
        : { rows: JSON.parse(text) };
      const payload = { ...input, version: data.version };
      const { after, digest } = await request(action, {
        ...payload,
        preview: true,
      });
      show({ after, payload: { ...payload, digest }, action });
    } catch (e) {
      report(String(e));
    }
  }
  async function apply() {
    try {
      if (preview) {
        await request(preview.action, preview.payload);
        show(undefined);
        set("");
        await refresh();
      }
    } catch (e) {
      fail(String(e));
    }
  }
  const diff = preview
    ? [
        ...new Set([...preview.after, ...data.records].map((r) => r.id)),
      ].flatMap((id) => {
        const old = data.records.find((r) => r.id === id),
          next = preview.after.find((r) => r.id === id);
        const keys = Object.keys({ ...old, ...next }).filter(
          (k) => JSON.stringify(old?.[k]) !== JSON.stringify(next?.[k]),
        );
        return keys.length
          ? [
              <section key={id}>
                <b>
                  {old ? (next ? "Update" : "Remove") : "Add"} · {id}
                </b>
                {keys.map((k) => (
                  <div key={k}>
                    {k}
                    <pre className="text-red-800">
                      − {JSON.stringify(old?.[k])}
                    </pre>
                    <pre className="text-green-900">
                      + {JSON.stringify(next?.[k])}
                    </pre>
                  </div>
                ))}
              </section>,
            ]
          : [];
      })
    : [];
  return (
    <div className="stack">
      <section className="stack">
        <h2>Session closeout</h2>
        <p>Record what happened and choose the next action for Today.</p>
        <button
          className="primary self-start"
          onClick={() => create(blank("session"))}
        >
          <Plus />
          Write closeout
        </button>
      </section>
      <section className="stack">
        <h2>Private handoff</h2>
        <p>
          Both Markdown exports contain spoilers.{" "}
          {data.stale ? "Snapshots are stale." : "Snapshots are current."}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            className="outlineBtn"
            onClick={async () => {
              try {
                await request("export", { version: data.version });
                await refresh();
              } catch (e) {
                report(String(e));
              }
            }}
          >
            Refresh exports
          </button>
          {["START_NEW_CHAT", "FULL_CONTEXT"].map((n) => (
            <a key={n} className="outlineBtn" href={"/api/export/" + n + ".md"}>
              <Download />
              {n}.md
            </a>
          ))}
        </div>
      </section>
      <section className="stack">
        <h2>Backup & recovery</h2>
        <a className="outlineBtn self-start" href="/api/backup">
          <Download />
          Studio ZIP · v1
        </a>
        <label>
          Preview a Studio ZIP against this library
          <input
            type="file"
            accept=".zip"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) review(f);
              e.target.value = "";
            }}
          />
        </label>
      </section>
      <section className="stack">
        <h2>Chat suggestions</h2>
        <p>
          Paste a JSON array of complete new records or changes with existing
          IDs. Include the source. Review each change before applying.
        </p>
        <textarea
          value={text}
          onChange={(e) => {
            set(e.target.value);
            show(undefined);
          }}
        />
        <button className="outlineBtn self-start" onClick={() => review()}>
          Preview JSON
        </button>
      </section>
      {preview && (
        <Modal close={() => show(undefined)}>
          <div className="stack">
            <h2>Review {preview.action}</h2>
            {problem && <p className="warning">{problem}</p>}
            <p>
              {diff.length} changes · {preview.after.length} records after
              applying
            </p>
            {diff}
            <button disabled={!diff.length} className="primary" onClick={apply}>
              {preview.action === "restore" ? (
                <>
                  <ArchiveRestore />
                  Restore and replace records
                </>
              ) : (
                "Apply reviewed changes"
              )}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
