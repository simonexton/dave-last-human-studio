import { AssetInputs } from "./assetTools";
import { nameOf, descriptionOf } from "./catalog.mjs";
import { useEffect, useRef, useState, ReactNode } from "react";
import { Recovery } from "./recovery";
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
  categories,
  category,
  agreed,
  confirmApproval,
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
    ref.current?.querySelector<HTMLInputElement>("[data-title]")?.focus();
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
function Relations({
  name,
  rows,
  ids,
  change,
  locked,
}: {
  name: string;
  rows: Row[];
  ids: string[];
  change: (ids: string[]) => void;
  locked?: string;
}) {
  const [term, type] = useState("");
  const matches = rows
    .filter(
      (x) =>
        !x.archived &&
        !ids.includes(x.id) &&
        (x.title + " " + x.id)
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.id === term.toLowerCase()) -
        Number(a.id === term.toLowerCase()),
    );
  return (
    <div className="min-w-0">
      <label>
        {name}
        <input
          type="search"
          autoComplete="off"
          placeholder="Search records…"
          value={term}
          onChange={(e) => type(e.target.value)}
        />
      </label>
      {term.trim() && (
        <div className="matches">
          {matches.map((x) => (
            <button
              className="row"
              key={x.id}
              onClick={() => {
                change([...ids, x.id]);
                type("");
              }}
            >
              {x.title}
              <small>{label(x.kind)}</small>
            </button>
          ))}
          {!matches.length && <small>No matching records</small>}
        </div>
      )}
      {!!ids.length && (
        <div className="flex flex-wrap gap-1 mt-2">
          {ids.map((id) => (
            <button
              key={id}
              disabled={id === locked}
              className="chip"
              onClick={() => change(ids.filter((x) => x !== id))}
            >
              {rows.find((x) => x.id === id)?.title ?? id}
              {locked !== id && <X />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Editor({
  initial,
  data,
  submit,
  where,
  close,
  alert,
}: {
  initial: Row;
  data: State;
  submit: (r: Row, files: File[]) => Promise<void>;
  where?: string;
  close: () => void;
  alert: ReactNode;
}) {
  const [r, set] = useState(initial),
    [preview, toggle] = useState(false),
    [busy, wait] = useState(false);
  const update = (k: string, v: unknown) => set({ ...r, [k]: v });
  const others = data.records.filter((b) => b.id !== r.id);
  const [files, choose] = useState<File[]>([]);
  const asset = r.kind === "asset";
  const separate =
    asset &&
    initial.id &&
    (descriptionOf(initial) !== initial.body ||
      initial.assetDescription !== undefined);
  const body = separate ? descriptionOf(r) : r.body;
  const idea = r.kind === "idea",
    roadmap =
      !initial.id && initial.kind === "task" && initial.links.length > 0,
    reviewTask = roadmap && initial.source === "Simon — Asset review";
  const advanced = useRef<HTMLDetailsElement>(null);
  function cancel() {
    if (
      !busy &&
      ((!files.length && JSON.stringify(initial) === JSON.stringify(r)) ||
        confirm("Discard unsaved changes?"))
    )
      close();
  }
  async function save() {
    if (busy || !r.title.trim()) return;
    if (
      files.length &&
      !asset &&
      !confirm(
        "Switching record type will leave your selected images out. Continue?",
      )
    )
      return;
    if ((idea || initial.kind === "idea") && r.decision !== initial.decision) {
      if (
        agreed(r)
          ? !confirmApproval(r)
          : !confirm("Change creative approval to " + label(r.decision) + "?")
      )
        return;
    }
    wait(true);
    try {
      await submit(
        {
          ...r,
          title: r.title.trim(),
          ...(asset
            ? { tags: r.tags?.map((s) => s.trim()).filter(Boolean) }
            : {}),
          id:
            r.id ||
            (r.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .slice(0, 55) || r.kind) +
              "-" +
              crypto.randomUUID().slice(0, 8),
        },
        asset ? files : [],
      );
    } finally {
      wait(false);
    }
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
    <Modal close={cancel}>
      <div
        className="stack editor"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat) save();
          }
        }}
      >
        <div className="pr-7">
          <h2>
            {asset
              ? initial.id
                ? "Edit " + nameOf(initial)
                : "Add asset"
              : initial.id
                ? "Edit " + initial.kind
                : idea
                  ? "Capture an idea"
                  : roadmap
                    ? reviewTask
                      ? "Create review task"
                      : "Add to roadmap"
                    : r.kind === "session"
                      ? "Session closeout"
                      : "New " + r.kind}
          </h2>
          <p>
            {asset
              ? ""
              : initial.id
                ? initial.title
                : idea
                  ? "Something for the game? Write it down now. You can organise it later."
                  : roadmap
                    ? reviewTask
                      ? "Review the planned changes for this asset."
                      : "Review your planned task. The original idea keeps its creative approval."
                    : ""}
          </p>
        </div>
        <label>
          {asset ? "Asset name" : idea ? "What's your idea?" : "Title"}
          <input
            data-title
            required
            maxLength={250}
            autoComplete="off"
            value={asset ? nameOf(r) : r.title}
            placeholder={
              asset
                ? "English Oak — Young"
                : idea
                  ? "e.g. Dave finds a football"
                  : ""
            }
            onChange={(e) =>
              asset
                ? set({
                    ...r,
                    title: e.target.value,
                    displayName: e.target.value,
                  })
                : update("title", e.target.value)
            }
          />
        </label>
        <div>
          <button className="link float-right" onClick={() => toggle(!preview)}>
            {preview ? "Write" : "Preview"}
          </button>
          <label htmlFor="description">
            {idea && !initial.id ? "Tell us a little more" : "Description"}
          </label>{" "}
          <small>Optional</small>
          {preview ? (
            <Reader body={body} sources={data.sources} open={() => {}} />
          ) : (
            <textarea
              id="description"
              rows={5}
              placeholder={
                asset
                  ? "A smaller oak tree for the edge of the village green."
                  : idea
                    ? "Describe what happens, who is involved or why it might be fun."
                    : ""
              }
              value={body}
              onChange={(e) =>
                update(separate ? "assetDescription" : "body", e.target.value)
              }
            />
          )}
        </div>
        {asset ? (
          <AssetInputs
            r={r}
            rows={data.records}
            update={update}
            files={files}
            set={choose}
            where={where}
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {idea && (
              <label>
                Category
                <select
                  aria-label="Category"
                  value={category(r)}
                  onChange={(e) => {
                    const v =
                      e.target.value === ""
                        ? prompt(
                            "New category name (up to 80 characters)",
                          )?.trim()
                        : e.target.value;
                    if (v && v.length <= 80) update("ideaCategory", v);
                    else if (v) window.alert("Use up to 80 characters.");
                  }}
                >
                  {categories([...data.records, r]).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                  <option value="">+ New category…</option>
                </select>
              </label>
            )}
            <Relations
              name="Related to"
              rows={others}
              ids={r.links}
              locked={roadmap ? initial.links[0] : undefined}
              change={(ids) => update("links", ids)}
            />
            {!idea && fields[r.kind]?.map(input)}
          </div>
        )}
        <details ref={advanced} open={!idea && !roadmap && !asset}>
          <summary>{asset ? "More options" : "Advanced options"}</summary>
          <div className="grid sm:grid-cols-2 gap-4 mt-3">
            {separate && (
              <label className="sm:col-span-2">
                Full record and source notes
                <textarea
                  rows={5}
                  value={r.body}
                  onChange={(e) => update("body", e.target.value)}
                />
              </label>
            )}
            {asset && (
              <>
                <Relations
                  name="Related to"
                  rows={others}
                  ids={r.links}
                  change={(ids) => update("links", ids)}
                />
                {fields.asset.map(input)}
                <label>
                  Variant family
                  <input
                    value={r.variantGroup || ""}
                    onChange={(e) => update("variantGroup", e.target.value)}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={!!r.reviewReady}
                    onChange={(e) => update("reviewReady", e.target.checked)}
                  />{" "}
                  Ready for review
                </label>
              </>
            )}
            {!roadmap && (
              <label>
                Record type
                <small>What kind of information are you saving?</small>
                <Select
                  name="Record type"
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
            )}
            <label>
              Creative approval
              <small>Has this idea been agreed as part of the game?</small>
              <Select
                name="Creative approval"
                items={decisions}
                value={r.decision}
                onChange={(v) => update("decision", v)}
              />
            </label>
            <label>
              Development status
              <small>Where is this in the production process?</small>
              <Select
                name="Development status"
                items={flows}
                value={r.workflow}
                onChange={(v) => update("workflow", v)}
              />
            </label>
            <div>
              {input("source")}
              <small>Where did this information come from?</small>
              <datalist id="sources">
                {data.sources.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div>
              <Relations
                name="Prerequisites"
                rows={others}
                ids={r.requires ?? []}
                change={(ids) => update("requires", ids)}
              />
              <small>What needs to happen before this can be completed?</small>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={r.conflict === true}
                  onChange={(e) => update("conflict", e.target.checked)}
                />{" "}
                Flag conflict
              </label>
              <small>
                Does this contradict an existing decision or need special
                attention?
              </small>
            </div>
            {r.kind === "asset" &&
              ["inEngine"].map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={!!r[k]}
                    onChange={(e) => update(k, e.target.checked)}
                  />{" "}
                  {k === "inEngine" ? "Confirmed in Godot" : label(k)}
                </label>
              ))}
          </div>
        </details>
        {alert}
        <div className="flex gap-3 flex-wrap items-center">
          <button
            className="primary"
            disabled={busy || !r.title.trim()}
            onClick={save}
          >
            <Save />
            {asset
              ? initial.id
                ? "Save asset"
                : "Add asset"
              : idea
                ? "Save idea"
                : roadmap
                  ? "Create task"
                  : "Save record"}
          </button>
          <button className="outlineBtn" onClick={cancel}>
            Cancel
          </button>
          {idea && !initial.id && (
            <button
              className="link sm:ml-auto"
              onClick={() => {
                advanced.current!.open = true;
                advanced.current!.querySelector("select")?.focus();
              }}
            >
              Create another record type
            </button>
          )}
        </div>
      </div>
    </Modal>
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
  children,
}: {
  data: State;
  children: ReactNode;
  refresh: () => Promise<void>;
  create: (r: Row) => void;
  report: (s: string) => void;
}) {
  const [problem, fail] = useState("");
  const [text, set] = useState(""),
    [preview, show] = useState<{
      after: Row[];
      recoveryMessage?: string | null;
      currentMessage?: string | null;
      artworkChange?: { guides: string[]; packages: string[] };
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
      const { after, digest, recoveryMessage, currentMessage, artworkChange } =
        await request(action, {
          ...payload,
          preview: true,
        });
      show({
        after,
        recoveryMessage,
        currentMessage,
        artworkChange,
        payload: { ...payload, digest },
        action,
      });
    } catch (e) {
      report(String(e));
    }
  }
  async function apply() {
    try {
      if (preview) {
        if (preview.action === "import") {
          const approvals = preview.after.filter((r) => {
            const old = data.records.find((x) => x.id === r.id);
            return (
              r.kind === "idea" &&
              r.decision !== old?.decision &&
              (old || agreed(r))
            );
          });
          if (
            approvals.length &&
            !confirm(
              "Confirm creative approval changes?\n" +
                approvals
                  .map((r) => r.title + " · " + label(r.decision))
                  .join("\n"),
            )
          )
            return;
        }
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
  const messageChange =
    preview?.recoveryMessage !== undefined &&
    preview.recoveryMessage !== preview.currentMessage;
  const changes =
    diff.length + Number(messageChange) + Number(!!preview?.artworkChange);
  if (!data.defaultMessage?.trim() || !("lastExport" in data)) {
    return (
      <section className="stack">
        <h2>Handoff needs an updated Studio server</h2>
        <p role="alert" className="handoff-caution">
          The running server is missing the recovery message or export details.
          Restart Studio from this project, then reload Handoff.
        </p>
        <button
          className="primary self-start"
          onClick={() => refresh().catch((e) => report(String(e)))}
        >
          Reload Handoff
        </button>
      </section>
    );
  }
  return (
    <div className="stack">
      <Recovery data={data} refresh={refresh} />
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
        {children}
      </section>
      <section className="stack">
        <h2>Chat suggestions</h2>
        <ol className="list-decimal pl-6 space-y-1">
          <li>
            Ask ChatGPT to prepare a Studio-compatible JSON update containing
            agreed ideas or decisions.
          </li>
          <li>Open the downloaded JSON file and copy its contents.</li>
          <li>Paste the complete contents into the field below.</li>
          <li>
            Select <b>Preview JSON</b>.
          </li>
          <li>Review the proposed additions and updates.</li>
          <li>Apply the approved changes.</li>
          <li>Choose Refresh documents to include the latest records.</li>
        </ol>
        <p>
          Paste a JSON array of complete new records or changes with existing
          IDs. Include the source for new records. Importing suggestions changes
          Studio only. Game and Art stay untouched.
        </p>
        <details>
          <summary>JSON format for ChatGPT</summary>
          <p>
            Use a unique new ID. For updates include only the ID and changed
            fields. Arrays replace the whole list. Check creative approval
            before applying.
          </p>
          <textarea
            aria-label="Idea example"
            readOnly
            rows={7}
            onFocus={(e) => e.target.select()}
            value={JSON.stringify(
              [
                {
                  id: "idea-your-unique-name",
                  kind: "idea",
                  title: "Your title",
                  body: "",
                  decision: "proposed",
                  workflow: "ideas",
                  ideaCategory: "Gameplay",
                  links: ["dave"],
                  source: "ChatGPT suggestion",
                },
              ],
              null,
              2,
            )}
          />
        </details>
        <textarea
          aria-label="Chat suggestions JSON"
          rows={5}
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
      <section className="stack">
        <h2>Studio backup and recovery</h2>
        <p>
          Create a backup of your Studio library so you can recover your design
          records and Studio data if needed.
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>ChatGPT exports help you continue a conversation.</li>
          <li>
            The Studio ZIP stores all records, the historical archive including
            images, your recovery message, package locations and saved artwork
            guides. Keep the app separately. You can regenerate the Markdown
            exports.
          </li>
          <li>
            External Art originals, uploads and Game files are excluded. Back up
            the full Art folder separately. Studio restores associations only.
          </li>
          <li>GitHub only protects files you have committed and pushed.</li>
        </ul>
        <a className="outlineBtn self-start" href="/api/backup">
          <Download />
          Download Studio ZIP · v2
        </a>
        <p className="handoff-note">
          Back up first. Restore requires a matching archive. Backups without
          artwork settings preserve the current guide. Older v1 ZIPs leave your
          recovery message unchanged.
        </p>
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
      {preview && (
        <Modal close={() => show(undefined)}>
          <div className="stack">
            <h2>Review {preview.action}</h2>
            {problem && <p className="warning">{problem}</p>}
            <p>
              {changes} {changes === 1 ? "change" : "changes"} ·{" "}
              {preview.after.length} records after applying
            </p>
            {preview.action === "restore" &&
              (messageChange ? (
                <section>
                  <b>Replace saved recovery message</b>
                  <p>Current message</p>
                  <pre>{preview.currentMessage ?? data.defaultMessage}</pre>
                  <p>
                    {preview.recoveryMessage === null
                      ? "Restore Studio default"
                      : "Message from backup"}
                  </p>
                  <pre>{preview.recoveryMessage ?? data.defaultMessage}</pre>
                </section>
              ) : (
                <p>Saved recovery message unchanged.</p>
              ))}
            {preview.artworkChange && (
              <section>
                <b>Replace Studio artwork settings and guide history</b>
                <p>
                  {preview.artworkChange.packages.length} package locations ·{" "}
                  {preview.artworkChange.guides.length} guide versions. External
                  files remain untouched.
                </p>
                <pre>
                  {preview.artworkChange.guides.at(-1) || "No guide selected"}
                </pre>
              </section>
            )}
            {diff}
            <button disabled={!changes} className="primary" onClick={apply}>
              {preview.action === "restore" ? (
                <>
                  <ArchiveRestore />
                  {messageChange
                    ? "Restore reviewed changes"
                    : "Restore and replace records"}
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
