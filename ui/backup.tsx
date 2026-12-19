import { useEffect, useState, useRef } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Download,
  History,
  FolderOpen,
  Clock,
  Ellipsis,
  LockKeyhole,
  CheckCircle2,
  ArchiveRestore,
  HardDrive,
  Search,
} from "lucide-react";
import { request, Row, State } from "./model";
import { Modal } from "./parts";
import "./backup.css";
type Point = {
  id: string;
  created: string;
  verified: string;
  type: string;
  name: string;
  label: string;
  keep: boolean;
  records: number;
  size: number;
  failed: boolean;
  available: boolean;
  problem: string;
  directory: string;
};
const limits = ["hourly", "daily", "weekly", "monthly", "safety"] as const;
type Policy = { frequency: string; time: string } & Record<
  (typeof limits)[number],
  number
>;
type Status = {
  level: string;
  changed: boolean;
  overdue: boolean;
  enabled: boolean;
  next: string | null;
  policy: Policy;
  folder: string;
  isDefault: boolean;
  items: Point[];
  failure: string;
  problem: string;
  log: { date: string; message: string }[];
};
type Preview = {
  after: Row[];
  currentMessage: string | null;
  recoveryMessage?: string | null;
  artworkChange?: {
    guides: string[];
    packages: string[];
    production?: object;
    management?: object;
  };
  guidesChanged: boolean;
  archiveCount: number;
  archiveChanges: string[];
  missing: string[];
  policyChange?: Policy;
  digest: string;
  payload: object;
};
const frequencies: Record<string, string> = {
  Hourly: "Every hour",
  SixHours: "Every 6 hours",
  Daily: "Daily",
  Weekly: "Weekly",
  Disabled: "Disabled",
};
const kinds: Record<string, string> = {
  Manual: "Manual",
  Automatic: "Automatic",
  PreImport: "Before import",
  PreRestore: "Before restore",
  PreChange: "Before changes",
};
const good = (s: Status) => s.items.filter((v) => v.available && !v.failed);
function when(date?: string | null) {
  if (!date) return "None yet";
  const d = new Date(date),
    today = new Date(),
    day = (diff: number) =>
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + diff,
      ).toDateString();
  const name =
    d.toDateString() === day(0)
      ? "Today"
      : d.toDateString() === day(-1)
        ? "Yesterday"
        : d.toDateString() === day(1)
          ? "Tomorrow"
          : d.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
  return (
    name +
    " at " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  );
}
const latestCheck = (s: Status) =>
  good(s)
    .map((v) => v.verified)
    .sort()
    .at(-1);
export function backupTitle(s: Status) {
  return s.level === "green"
    ? "Backup verified · " + when(latestCheck(s))
    : s.level === "amber"
      ? "Backup recommended · " + when(good(s)[0]?.created)
      : "Backup attention required";
}
export function useProtection(version: string | undefined, page: string) {
  const [status, set] = useState<Status>(),
    [error, fail] = useState("");
  const seq = useRef(0);
  async function load() {
    const id = ++seq.current;
    try {
      const value = await request("protection");
      if (id === seq.current) {
        set(value);
        fail("");
      }
    } catch (e) {
      if (id === seq.current) {
        fail(String(e));
        set(undefined);
      }
    }
  }
  useEffect(() => {
    if (!version) return;
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [version, page]);
  return { status, error, load };
}
function Totals({ rows }: { rows: Row[] }) {
  return (
    <p className="bkTotals">
      {rows.length} records · {rows.filter((r) => r.kind === "asset").length}{" "}
      assets · {rows.filter((r) => r.kind === "idea").length} ideas
    </p>
  );
}
function Comparison({ data, p }: { data: State; p: Preview }) {
  const before = new Map(data.records.map((r) => [r.id, r])),
    after = new Map(p.after.map((r) => [r.id, r]));
  const diff = (a: unknown, b: unknown) =>
    JSON.stringify(a) !== JSON.stringify(b);
  const changed = p.after.filter(
    (r) => before.has(r.id) && diff(r, before.get(r.id)),
  );
  const summary = (name: string, list: Row[]) => (
    <details>
      <summary>
        {list.length}{" "}
        {list.length === 1
          ? name.replace("records", "record").replace("changes", "change")
          : name}
      </summary>
      {list.map((r) => (
        <div key={r.id}>
          {r.title} · {r.id}
        </div>
      ))}
    </details>
  );
  const all = [...new Set([...before.keys(), ...after.keys()])];
  const subset = (keys: (keyof Row)[]) =>
    all
      .filter((id) =>
        keys.some((k) => diff(before.get(id)?.[k], after.get(id)?.[k])),
      )
      .map((id) => after.get(id) ?? before.get(id)!);
  const message =
    p.recoveryMessage !== undefined && p.currentMessage !== p.recoveryMessage;
  return (
    <div className="bkCompare">
      <div className="bkPair">
        <section>
          <b>Current Studio</b>
          <Totals rows={data.records} />
        </section>
        <section>
          <b>Selected backup</b>
          <Totals rows={p.after} />
        </section>
      </div>
      {summary(
        "records to add",
        p.after.filter((r) => !before.has(r.id)),
      )}
      {summary("records to replace", changed)}
      {summary(
        "records to remove",
        data.records.filter((r) => !after.has(r.id)),
      )}
      {summary(
        "decision, approval or review changes",
        subset([
          "decision",
          "visuallyApproved",
          "appearanceReviews",
          "inEngine",
        ]),
      )}
      {summary(
        "relationship or file link changes",
        subset([
          "links",
          "requires",
          "media",
          "artPath",
          "artFiles",
          "gamePath",
          "cover",
        ]),
      )}
      {p.archiveChanges.length ? (
        <p className="bkFeedback red">
          Historical files differ. Use a matching clean copy of Studio to keep
          your original history safe. {p.archiveChanges.join(", ")}
        </p>
      ) : (
        <p>Historical archive unchanged · {p.archiveCount} files checked.</p>
      )}
      {p.missing.length > 0 && (
        <details>
          <summary>{p.missing.length} artwork paths unavailable</summary>
          <p>
            Studio will preserve these associations. Restore the separate Art
            folder and use Check files.
          </p>
          {p.missing.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </details>
      )}
      <p>
        {p.artworkChange
          ? "Replace artwork settings · " +
            p.artworkChange.packages.length +
            " packages · " +
            Object.keys(p.artworkChange.production || {}).length +
            " model settings"
          : "Artwork settings unchanged."}{" "}
        {p.guidesChanged
          ? "Replace guide history with " +
            p.artworkChange?.guides.length +
            " saved versions."
          : "Guide history unchanged."}
      </p>
      {p.artworkChange && (
        <details>
          <summary>Review saved artwork settings</summary>
          <pre>{JSON.stringify(p.artworkChange, null, 2)}</pre>
        </details>
      )}
      {p.policyChange && (
        <p>
          Restore backup schedule · {frequencies[p.policyChange.frequency]} ·{" "}
          {p.policyChange.time}. This computer keeps its destination.
        </p>
      )}
      {message ? (
        <details>
          <summary>Replace saved recovery message</summary>
          <p>Current message</p>
          <pre>{p.currentMessage ?? data.defaultMessage}</pre>
          <p>Message from backup</p>
          <pre>{p.recoveryMessage ?? data.defaultMessage}</pre>
        </details>
      ) : (
        <p>Saved recovery message unchanged.</p>
      )}
      {changed.length > 0 && (
        <details>
          <summary>Review changed fields</summary>
          {changed.map((r) => (
            <details key={r.id}>
              <summary>{r.title}</summary>
              {Object.keys({ ...before.get(r.id), ...r }).map((k) => {
                const old = before.get(r.id)?.[k],
                  next = r[k];
                return diff(old, next) ? (
                  <div key={k}>
                    {k}
                    <pre>
                      − {JSON.stringify(old)}
                      {"\n"}+ {JSON.stringify(next)}
                    </pre>
                  </div>
                ) : null;
              })}
            </details>
          ))}
        </details>
      )}
    </div>
  );
}
export function BackupPage({
  data,
  refresh,
  protection,
}: {
  data: State;
  refresh: () => Promise<void>;
  protection: ReturnType<typeof useProtection>;
}) {
  const { status: s, load, error } = protection;
  const [busy, setBusy] = useState(""),
    [message, tell] = useState(""),
    [problem, fail] = useState("");
  const [query, search] = useState(""),
    [filter, choose] = useState("All"),
    [limit, more] = useState(8);
  const [draft, edit] = useState<Policy>(),
    [policyReview, show] = useState<{ list: string[]; token: string }>(),
    [preview, review] = useState<Preview>(),
    [point, select] = useState<Point>(),
    [label, rename] = useState(""),
    [remove, ask] = useState(false),
    [agreed, agree] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  function close() {
    if (busy) return;
    select(undefined);
    review(undefined);
    show(undefined);
    ask(false);
    agree(false);
    fail("");
  }
  useEffect(() => {
    if (message || problem)
      document
        .querySelector(".backups .bkFeedback[role]")
        ?.scrollIntoView({ block: "nearest" });
  }, [message, problem]);
  async function run(progress: string, fn: () => Promise<string>) {
    if (busy) return;
    setBusy(progress);
    fail("");
    tell("");
    try {
      const msg = await fn();
      tell(msg);
      if (msg) close();
    } catch (e) {
      fail(String(e));
    } finally {
      await load();
      setBusy("");
    }
  }
  const act = (action: string, params: object = {}, progress = "Working…") =>
    run(progress, async () => {
      const result = await request("protection/" + action, params);
      if (action === "settings") edit(undefined);
      return result.message;
    });
  function compare(item: File | Point) {
    run("Verifying backup and preparing comparison…", async () => {
      if (item instanceof File && item.size > 65000000)
        throw Error("Select a Studio ZIP under 65 MB.");
      const payload = {
        version: data.version,
        ...(item instanceof File
          ? {
              zip: await new Promise<string>((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(String(r.result).split(",")[1]);
                r.onerror = reject;
                r.readAsDataURL(item);
              }),
            }
          : { id: item.id }),
      };
      const result = await request("restore", { ...payload, preview: true });
      select(undefined);
      review({ ...result, payload });
      agree(false);
      return "";
    });
  }
  if (!s)
    return (
      <section>
        {error || "Checking recovery points…"}
        {error && (
          <button className="link" onClick={load}>
            Retry
          </button>
        )}
      </section>
    );
  const p = draft ?? s.policy,
    points = good(s),
    latest = points[0],
    item = point;
  const filtered = s.items.filter(
    (v) =>
      (filter === "All" ||
        filter === v.type ||
        (filter === "Safety" && v.type.startsWith("Pre")) ||
        (filter === "Protected" && v.keep) ||
        (filter === "Failed verification" && (v.failed || !v.available))) &&
      [v.name, v.label, kinds[v.type], when(v.created)]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const feedback = (
    <>
      {busy && (
        <p role="status" className="bkFeedback">
          {busy}
        </p>
      )}
      {problem && (
        <p role="alert" className="bkFeedback red">
          {problem}
        </p>
      )}
    </>
  );
  return (
    <div className="stack backups" aria-busy={!!busy}>
      <section className={"bkStatus " + s.level}>
        <div className="bkHeadline">
          <span className="bkSeal">
            {s.level === "green" ? <ShieldCheck /> : <ShieldAlert />}
          </span>
          <div>
            <h2>
              {s.level === "green"
                ? "Studio data protected"
                : s.level === "amber"
                  ? "Backup recommended"
                  : "Backup attention required"}
            </h2>
            <Totals rows={data.records} />
          </div>
        </div>
        <div className="bkStats">
          <div>
            <small>Last successful backup</small>
            <b>{when(latest?.created)}</b>
          </div>
          <div>
            <small>Last verified</small>
            <b>{when(latestCheck(s))}</b>
          </div>
          <div>
            <small>Automatic backups · {frequencies[s.policy.frequency]}</small>
            <b>
              {s.policy.frequency === "Disabled"
                ? "No scheduled backup"
                : s.overdue
                  ? "Due now"
                  : when(s.next)}
            </b>
          </div>
          <div>
            <small>Recovery points</small>
            <b>{points.length} verified</b>
          </div>
        </div>
        <p>
          {!latest
            ? "Create a verified backup to protect your work."
            : s.changed
              ? "There are saved changes since your last backup."
              : "All saved changes are included."}{" "}
          {s.failure || s.problem || s.items.find((v) => v.problem)?.problem}
        </p>
        <p className="bkPath">
          <HardDrive /> {s.folder}
        </p>
        <small>
          {s.isDefault
            ? "Local protection only. Keep an independent copy on another drive."
            : "Selected folder. Independent storage has not been verified."}
        </small>
      </section>
      <div className="bkActions" aria-label="Quick actions">
        <button
          className="primary"
          disabled={!!busy}
          onClick={() =>
            act("create", {}, "Saving and verifying your Studio backup…")
          }
        >
          <ShieldCheck />
          {s.failure ? "Retry · Back up now" : "Back up now"}
        </button>
        <a className="outlineBtn" href="/api/backup">
          <Download />
          Download backup
        </a>
        <button className="outlineBtn" onClick={() => file.current?.click()}>
          <ArchiveRestore />
          Restore backup
        </button>
      </div>
      {!(point || preview || policyReview) && feedback}
      {message && (
        <p className="bkFeedback" role="status">
          {message}
        </p>
      )}
      <section className="stack">
        <h2>
          <Clock />
          Automatic backup settings
        </h2>
        <div className="bkActions">
          <label>
            Frequency
            <select
              value={p.frequency}
              onChange={(e) => edit({ ...p, frequency: e.target.value })}
            >
              {Object.entries(frequencies).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {["Daily", "Weekly"].includes(p.frequency) && (
            <label>
              Preferred local time
              <input
                type="time"
                value={p.time}
                onChange={(e) => edit({ ...p, time: e.target.value })}
              />
            </label>
          )}
          <button
            className="outlineBtn"
            disabled={!draft || !!busy}
            onClick={() => act("settings", { policy: p })}
          >
            Save settings
          </button>
        </div>
        <p>
          Studio checks for changes even with the browser closed. Leave the
          computer and Studio server running. Missed backups catch up at
          startup.
        </p>
        <details>
          <summary>Backup location</summary>
          <p className="bkPath">{s.folder}</p>
          <p>
            A copy on the same drive cannot protect against drive failure.
            Choose a private folder on another drive or save a download
            separately. Studio cannot confirm independent storage.
          </p>
          <div className="bkActions">
            <button
              className="outlineBtn"
              onClick={() =>
                act("choose", {}, "Choose a folder in the Windows window…")
              }
            >
              Change destination
            </button>
            <button className="link" onClick={() => act("test")}>
              Test destination
            </button>
            <button className="link" onClick={() => act("open")}>
              <FolderOpen />
              Open backup folder
            </button>
            <button className="link" onClick={() => act("default")}>
              Restore default location
            </button>
          </div>
        </details>
        <details>
          <summary>
            How many backups to keep · Automatic deletion{" "}
            {s.enabled ? "on" : "off"}
          </summary>
          <p>
            Keep the latest automatic copies and one per day, week and month.
            Safety copies have their own limit. Manual copies start protected.
            Saving settings turns cleanup off until you approve a preview.
          </p>
          <div className="bkLimits">
            {limits.map((k) => (
              <label key={k}>
                {k === "hourly" ? "Recent" : k}
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={p[k]}
                  onChange={(e) => edit({ ...p, [k]: +e.target.value })}
                />
              </label>
            ))}
          </div>
          <div className="bkActions">
            <button
              className="outlineBtn"
              onClick={() =>
                run("Reviewing history…", async () => {
                  show(await request("protection/preview", { policy: p }));
                  return "";
                })
              }
            >
              Preview retention
            </button>
            {s.enabled && (
              <button
                className="link"
                onClick={() => act("settings", { policy: p })}
              >
                Turn off automatic deletion
              </button>
            )}
          </div>
        </details>
      </section>
      <section className="stack">
        <h2>
          <History />
          Backup history
        </h2>
        <div className="bkActions">
          <label className="bkSearch">
            <Search />
            <input
              aria-label="Search backups"
              placeholder="Search by name, label or date"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter backups"
            value={filter}
            onChange={(e) => choose(e.target.value)}
          >
            {[
              "All",
              "Manual",
              "Automatic",
              "Safety",
              "Protected",
              "Failed verification",
            ].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          {filtered.slice(0, limit).map((v) => (
            <div className="bkRow" key={v.id}>
              <div>
                <b title={new Date(v.created).toLocaleString("en-GB")}>
                  {v.label || when(v.created)}
                </b>
                <small>
                  {v.label && when(v.created) + " · "}
                  {kinds[v.type]} {v.keep && " · Protected"}
                </small>
              </div>
              <span>
                {v.records} records · {(v.size / 1048576).toFixed(1)} MB
              </span>
              <span className={v.failed || !v.available ? "red" : "green"}>
                {v.failed || !v.available ? <ShieldAlert /> : <CheckCircle2 />}
                {v.failed
                  ? "Failed verification"
                  : !v.available
                    ? "Unavailable"
                    : "Verified"}
              </span>
              <button
                className="outlineBtn"
                aria-label={"Backup options for " + v.name}
                onClick={() => {
                  select(v);
                  rename(v.label);
                  fail("");
                  tell("");
                }}
              >
                <Ellipsis />
              </button>
            </div>
          ))}
          {!filtered.length && (
            <p>
              {s.items.length
                ? "No matching backups."
                : "Your managed backups will appear here."}
            </p>
          )}
          {filtered.length > limit && (
            <button className="link" onClick={() => more(limit + 12)}>
              Show more
            </button>
          )}
        </div>
        <details>
          <summary>Activity and technical details</summary>
          {s.log.map((l, i) => (
            <p key={i}>
              {new Date(l.date).toLocaleString("en-GB")} · {l.message}
            </p>
          ))}
        </details>
      </section>
      <section className="stack">
        <h2>Restore Studio</h2>
        <p>
          Choose Preview restore from a backup’s menu or select a Studio ZIP
          below. You’ll review the changes before anything is replaced.
        </p>
        <input
          type="file"
          aria-label="Choose Studio ZIP"
          ref={file}
          accept=".zip"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) compare(f);
            e.target.value = "";
          }}
        />
      </section>
      <section>
        <details>
          <summary>What does Studio back up?</summary>
          <p>
            Your Studio backup protects the information about your game. Keep
            separate backups of your original artwork and game project.
          </p>
          <p>
            Included · Design and development history, story, characters,
            puzzles, ideas, decisions, Asset Library records, reviews,
            approvals, artwork associations, saved guides, your ChatGPT message,
            Studio settings and historical files.
          </p>
          <p>
            Back up separately · Art including the Artwork Bin, the Game project
            and Studio application source code. Downloads don’t count as
            verified independent copies.
          </p>
        </details>
      </section>
      {(point || preview || policyReview) && (
        <Modal close={close}>
          <div className="stack backups">
            {item &&
              (remove ? (
                <>
                  <h2>Delete this backup?</h2>
                  <p>{item.name}</p>
                  <p>
                    Studio cannot undo deletion. Your current records stay in
                    place.
                  </p>
                  <button
                    className="outlineBtn red"
                    onClick={() =>
                      act("delete", {
                        id: item.id,
                        name: item.name,
                        confirm: true,
                      })
                    }
                  >
                    Confirm deletion
                  </button>
                </>
              ) : (
                <>
                  <h2>{item.label || kinds[item.type] + " backup"}</h2>
                  <p>
                    {item.directory} / {item.name}
                  </p>
                  <p>
                    {item.problem ||
                      (item.failed
                        ? "Verification failed."
                        : "Verified " +
                          new Date(item.verified).toLocaleString("en-GB"))}
                  </p>
                  <div className="bkActions">
                    <button
                      className="primary"
                      disabled={!item.available || item.failed}
                      onClick={() => compare(item)}
                    >
                      Preview restore
                    </button>
                    <button
                      className="outlineBtn"
                      onClick={() =>
                        act("verify", { id: item.id }, "Checking every file…")
                      }
                    >
                      Verify again
                    </button>
                    {item.available && (
                      <a
                        className="outlineBtn"
                        href={"/api/protection/download/" + item.id}
                      >
                        <Download />
                        Download
                      </a>
                    )}
                  </div>
                  <div className="bkActions">
                    <label>
                      Backup label
                      <input
                        maxLength={90}
                        value={label}
                        onChange={(e) => rename(e.target.value)}
                      />
                    </label>
                    <button
                      className="outlineBtn"
                      onClick={() => act("label", { id: item.id, label })}
                    >
                      Rename label
                    </button>
                  </div>
                  <button
                    className="link"
                    onClick={() =>
                      act("keep", { id: item.id, keep: !item.keep })
                    }
                  >
                    <LockKeyhole />
                    {item.keep ? "Remove Keep forever" : "Keep forever"}
                  </button>
                  <button
                    className="link"
                    onClick={() => act("open", { id: item.id })}
                  >
                    <FolderOpen />
                    Open containing folder
                  </button>
                  {item.keep ? (
                    <p>Remove protection before deleting this backup.</p>
                  ) : !points.some((v) => v.id !== item.id) ? (
                    <p>
                      Keep the last verified recovery point. Create another
                      backup first.
                    </p>
                  ) : (
                    <button className="link red" onClick={() => ask(true)}>
                      Delete backup
                    </button>
                  )}
                </>
              ))}
            {policyReview && (
              <>
                <h2>Retention preview</h2>
                <p>
                  After the next verified backup Studio will remove older
                  eligible copies in this destination. Protected copies stay
                  safe. These {policyReview.list.length} would be eligible
                  today.
                </p>
                {policyReview.list.map((n) => (
                  <p key={n}>{n}</p>
                ))}
                <label>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => agree(e.target.checked)}
                  />{" "}
                  I agree to automatic deletion under these limits.
                </label>
                <button
                  className="primary"
                  disabled={!agreed}
                  onClick={() =>
                    act("settings", {
                      policy: p,
                      enable: true,
                      confirm: agreed,
                      token: policyReview.token,
                    })
                  }
                >
                  Enable automatic deletion
                </button>
              </>
            )}
            {preview && (
              <>
                <h2>Review restore</h2>
                <p className="bkFeedback amber">
                  Restoring can replace newer progress. Studio will first create
                  and verify a safety backup. Art and Game files will stay in
                  place.
                </p>
                <Comparison data={data} p={preview} />
                <label>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => agree(e.target.checked)}
                  />{" "}
                  I understand that newer Studio progress may be replaced.
                </label>
                <button
                  className="primary"
                  disabled={
                    !agreed || !!busy || preview.archiveChanges.length > 0
                  }
                  onClick={() =>
                    run(
                      "Verifying a safety backup and restoring Studio…",
                      async () => {
                        await request("restore", {
                          ...preview.payload,
                          digest: preview.digest,
                        });
                        await refresh();
                        return "Studio restored. Use Assets → Asset Library → Check files to reconnect missing artwork. Automatic deletion is off.";
                      },
                    )
                  }
                >
                  Restore reviewed changes
                </button>
              </>
            )}
            {feedback}
            <button className="link" onClick={close}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
