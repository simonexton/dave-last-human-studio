import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { z } from "zod";
import { atomic, safe, hash } from "./scripts/library.mjs";

const stamp = z.string().datetime();
const uuid = z.string().uuid();
const sha = z.string().regex(/^[0-9a-f]{64}$/);
const frequency = z.enum(["Hourly", "SixHours", "Daily", "Weekly", "Disabled"]);
const count = z.number().int().min(1).max(365);
export const policySchema = z
  .object({
    frequency,
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    hourly: count,
    daily: count,
    weekly: count,
    monthly: count,
    safety: count,
  })
  .strict();
export const defaults = {
  frequency: "Daily",
  time: "12:30",
  hourly: 24,
  daily: 14,
  weekly: 8,
  monthly: 12,
  safety: 10,
};
export function policy(root) {
  const p = safe(root, "protection.local");
  return fs.existsSync(p)
    ? policySchema.parse(JSON.parse(fs.readFileSync(p, "utf8")))
    : defaults;
}
const entry = z
  .object({
    id: uuid,
    created: stamp,
    verified: stamp,
    name: z
      .string()
      .regex(/^Studio_\d{4}-\d\d-\d\d_\d{6}_[A-Za-z]+_[a-f0-9-]{36}\.zip$/),
    type: z.enum([
      "Automatic",
      "Manual",
      "PreRestore",
      "PreImport",
      "PreChange",
    ]),
    directory: z.string(),
    identity: z.string(),
    label: z.string().max(90),
    keep: z.boolean(),
    size: z.number().int().positive().max(65000000),
    records: z.number().int().positive(),
    digest: sha,
    source: sha,
    important: sha.optional(),
    failed: z.boolean(),
  })
  .strict();
const schema = z
  .object({
    items: z.array(entry),
    folder: z.string(),
    identity: z.string(),
    next: stamp.nullable(),
    consent: sha.nullable(),
    log: z.array(z.object({ date: stamp, message: z.string() })),
    failure: z.string(),
    job: z.object({ id: uuid, pid: z.number().int() }).optional(),
  })
  .strict();
const ledger = ".local/backup-history.json";
const pad = (n) => String(n).padStart(2, "0");
const dateKey = (d) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export function filename(type, id = randomUUID(), now = new Date()) {
  return (
    "Studio_" +
    dateKey(now) +
    "_" +
    [now.getHours(), now.getMinutes(), now.getSeconds()].map(pad).join("") +
    "_" +
    type +
    "_" +
    id +
    ".zip"
  );
}
export function schedule(p, now) {
  if (p.frequency === "Disabled") return null;
  const next = new Date(now);
  if (["Hourly", "SixHours"].includes(p.frequency))
    next.setHours(
      next.getHours() + (p.frequency === "Hourly" ? 1 : 6),
      0,
      0,
      0,
    );
  else {
    const [h, m] = p.time.split(":").map(Number);
    next.setHours(h, m, 0, 0);
    if (next <= now)
      next.setDate(next.getDate() + (p.frequency === "Weekly" ? 7 : 1));
  }
  return next.toISOString();
}
function assert(ok, message) {
  if (!ok) throw Error(message);
}
const digest = (o) => hash(JSON.stringify(o));
const local = (root) => path.resolve(root, "backups", "managed");
const within = (a, b) => {
  const rel = path.relative(a, b);
  return (
    !path.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + path.sep)
  );
};
function folder(root, dir, identity = "", init = false) {
  const parsed = path.parse(dir);
  assert(
    path.isAbsolute(dir) &&
      path.resolve(dir) === dir &&
      dir !== parsed.root &&
      !dir.startsWith("\\\\") &&
      !dir.slice(parsed.root.length).includes(":"),
    "Select a dedicated folder on a local drive.",
  );
  const internal = dir === local(root);
  if (!internal) {
    for (const base of [
      path.resolve(root),
      path.resolve(root, "../Art"),
      path.resolve(root, "../Game"),
    ]) {
      assert(
        !within(base, dir) && !within(dir, base),
        "Choose a separate folder outside Studio, Art and Game.",
      );
    }
    assert(
      !path
        .relative(root, dir)
        .split(path.sep)
        .some((v) => v !== ".." && /^(\.|node_modules$)|[ .]$/i.test(v)),
      "Choose an ordinary backup folder.",
    );
  }
  if (internal && init)
    fs.mkdirSync(safe(root, "backups/managed"), { recursive: true });
  let cursor = parsed.root;
  for (const s of dir.slice(cursor.length).split(path.sep)) {
    cursor = path.join(cursor, s);
    const st = fs.lstatSync(cursor);
    assert(
      st.isDirectory() &&
        !st.isSymbolicLink() &&
        !path.relative(cursor, fs.realpathSync.native(cursor)),
      "Linked folders cannot store Studio backups.",
    );
  }
  const st = fs.statSync(dir, { bigint: true });
  const key = st.dev + "-" + st.ino;
  assert(
    !identity || identity === key,
    "This folder has been replaced. Select the intended folder again.",
  );
  return key;
}
function probe(root, dir, identity, init = false) {
  const key = folder(root, dir, identity, init);
  const f = path.join(dir, ".Studio-" + randomUUID() + ".tmp");
  const fd = fs.openSync(f, "wx");
  try {
    fs.writeSync(fd, "Studio");
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(f);
  }
  return key;
}
function regular(file) {
  const s = fs.lstatSync(file);
  assert(
    s.isFile() &&
      s.nlink === 1 &&
      !s.isSymbolicLink() &&
      !path.relative(file, fs.realpathSync.native(file)),
    "Unsafe backup file.",
  );
  return s;
}
function reason(e) {
  return (
    {
      ENOENT: "Reconnect the drive or check that the folder still exists.",
      ENOSPC: "Free some storage and retry.",
      EACCES: "Check folder permissions and retry.",
      EBUSY: "Close the open file and retry.",
      EPERM: "Close open files and check write access.",
      EEXIST: "Another operation is in progress. Retry shortly.",
    }[e.code] ||
    (e instanceof z.ZodError || e instanceof SyntaxError
      ? "Invalid backup information. Check the local history and your original ZIP."
      : String(e.message).slice(0, 300))
  );
}
async function choose() {
  assert(
    process.platform === "win32",
    "Folder selection needs Studio running on Windows.",
  );
  const script =
    "[Console]::OutputEncoding=[Text.Encoding]::UTF8;Add-Type -AssemblyName System.Windows.Forms;$d=New-Object System.Windows.Forms.FolderBrowserDialog;$d.Description='Choose a private Studio backup folder outside Art and Game';$d.ShowNewFolderButton=$false;if($d.ShowDialog() -eq 'OK'){[Console]::Write($d.SelectedPath)}";
  const { stdout } = await promisify(execFile)(
    "powershell.exe",
    ["-NoProfile", "-STA", "-Command", script],
    { windowsHide: true, timeout: 180000 },
  );
  return stdout.trim();
}
function week(d) {
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dateKey(d);
}
export function expired(items, p) {
  const keep = new Set();
  const active = items.filter((v) => !v.failed && v.available);
  if (active.length) keep.add(active[0].id);
  const auto = active.filter((v) => v.type === "Automatic");
  for (const [limit, list, bucket] of [
    [p.safety, active.filter((v) => v.type.startsWith("Pre")), (v) => v.id],
    [p.hourly, auto, (v) => v.id],
    [p.daily, auto, (v) => dateKey(new Date(v.created))],
    [p.weekly, auto, (v) => week(new Date(v.created))],
    [p.monthly, auto, (v) => dateKey(new Date(v.created)).slice(0, 7)],
  ]) {
    const seen = new Set();
    for (const v of list) {
      const key = bucket(v);
      if (seen.size >= limit) break;
      if (!seen.has(key)) keep.add(v.id);
      seen.add(key);
    }
  }
  return active.filter((v) => !v.keep && !keep.has(v.id));
}
export function protection(root, codec, options = {}) {
  const interrupted = () =>
    fs.existsSync(safe(root, ".local/restore-pending.json"));
  const now = () => options.now?.() ?? new Date();
  const store = (s) => {
    fs.mkdirSync(safe(root, ".local"), { recursive: true });
    atomic(root, ledger, JSON.stringify(schema.parse(s)));
  };
  function load() {
    const f = safe(root, ledger);
    if (!fs.existsSync(f))
      return {
        folder: local(root),
        identity: "",
        items: [],
        failure: "",
        next: null,
        consent: null,
        log: [],
      };
    regular(f);
    try {
      return schema.parse(JSON.parse(fs.readFileSync(f, "utf8")));
    } catch {
      throw Error(
        "Backup history is unreadable. Preserve the ZIP files and check the recovery guide before repairing local history.",
      );
    }
  }
  function note(s, message) {
    s.log.unshift({ date: now().toISOString(), message });
    s.log.length = Math.min(s.log.length, 60);
  }
  function failure(s, e) {
    s.failure = reason(e);
    note(s, s.failure);
    delete s.job;
    store(s);
    throw Error("Backup attention required. " + s.failure);
  }
  function locate(v) {
    folder(root, v.directory, v.identity);
    assert(
      v.name.endsWith("_" + v.type + "_" + v.id + ".zip"),
      "Invalid recovery point.",
    );
    const file = path.join(v.directory, v.name);
    assert(
      regular(file).size === v.size,
      "Backup size changed. Verify this copy.",
    );
    return file;
  }
  function bytes(v) {
    const b = fs.readFileSync(locate(v));
    assert(
      hash(b) === v.digest,
      "Backup checksum changed. Use another recovery point.",
    );
    return b;
  }
  function verify(v) {
    const result = codec.read(root, bytes(v));
    assert(
      result.rows.length === v.records && result.source === v.source,
      "Backup contents do not match the saved record.",
    );
    v.verified = now().toISOString();
    v.failed = false;
  }
  function find(s, id) {
    const item = s.items.find((v) => v.id === id);
    assert(item, "Recovery point unavailable.");
    return item;
  }
  const cache = new Map();
  function inspect(s) {
    return s.items.map((v) => {
      let available = false,
        problem = "";
      try {
        const f = locate(v),
          st = fs.statSync(f, { bigint: true }),
          key = [st.ino, st.ctimeNs, st.mtimeNs, v.digest].join(":");
        if (cache.get(f) !== key) {
          bytes(v);
          cache.set(f, key);
        }
        available = true;
      } catch (e) {
        problem = reason(e);
      }
      return { ...v, available, problem };
    });
  }
  function remove(s, v) {
    assert(!v.keep, "Remove Keep forever first.");
    const other = inspect(s).find(
      (x) => x.id !== v.id && x.available && !x.failed,
    );
    assert(other, "Keep the last verified backup. Create another one first.");
    verify(find(s, other.id));
    bytes(v);
    fs.unlinkSync(locate(v));
    s.items = s.items.filter((x) => x.id !== v.id);
    note(s, "Deleted " + v.name);
    store(s);
  }
  function candidates(s, p) {
    return expired(
      inspect(s).filter(
        (v) => v.directory === s.folder && v.identity === s.identity,
      ),
      p,
    );
  }
  function create(type = "Manual") {
    const s = load();
    assert(!s.job, "A backup is already running.");
    const id = randomUUID(),
      date = now(),
      name = filename(type, id, date),
      tmp = path.join(s.folder, "." + id + ".tmp");
    let staged = false;
    try {
      s.identity = probe(root, s.folder, s.identity, !s.identity);
      s.job = { id, pid: process.pid };
      store(s);
      const data = codec.backup(root),
        snapshot = codec.read(root, data);
      const space = fs.statfsSync(s.folder);
      assert(
        space.bavail * space.bsize > data.length,
        "Free more space for this backup.",
      );
      folder(root, s.folder, s.identity);
      const fd = fs.openSync(tmp, "wx");
      staged = true;
      try {
        fs.writeFileSync(fd, data);
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      assert(regular(tmp).size === data.length, "Incomplete backup file.");
      const disk = fs.readFileSync(tmp);
      assert(hash(disk) === hash(data), "Backup verification failed.");
      const checked = codec.read(root, disk);
      assert(
        checked.source === snapshot.source &&
          checked.source === codec.source(root),
        "Studio changed while backing up. Retry.",
      );
      const item = {
        id,
        name,
        type,
        directory: s.folder,
        identity: s.identity,
        label: "",
        keep: type === "Manual",
        size: data.length,
        created: date.toISOString(),
        verified: now().toISOString(),
        records: checked.rows.length,
        digest: hash(data),
        source: checked.source,
        important: codec.important?.(root),
        failed: false,
      };
      folder(root, s.folder, s.identity);
      const target = path.join(s.folder, name);
      try {
        fs.linkSync(tmp, target);
      } catch (e) {
        if (
          !["ENOSYS", "ENOTSUP", "EPERM", "EINVAL", "EOPNOTSUPP"].includes(
            e.code,
          )
        )
          throw e;
        // Removable filesystems may not support hard links. Publish the verified bytes exclusively.
        fs.copyFileSync(tmp, target, fs.constants.COPYFILE_EXCL);
      }
      fs.unlinkSync(tmp);
      staged = false;
      bytes(item);
      s.items.unshift(item);
      s.failure = "";
      delete s.job;
      const p = policy(root);
      if (!s.next || new Date(s.next) <= date || type === "Automatic")
        s.next = schedule(p, date);
      note(s, "Verified " + name);
      store(s);
      if (type !== "PreRestore" && s.consent === digest(p)) {
        for (const v of candidates(s, p)) remove(s, v);
      }
      return item;
    } catch (e) {
      if (staged)
        try {
          folder(root, s.folder, s.identity);
          regular(tmp);
          fs.unlinkSync(tmp);
        } catch {}
      return failure(s, e);
    }
  }
  function tick() {
    const s = load();
    if (s.job) {
      try {
        process.kill(s.job.pid, 0);
        return;
      } catch (e) {
        if (e.code !== "ESRCH") return;
      }
      try {
        folder(root, s.folder, s.identity);
        const tmp = path.join(s.folder, "." + s.job.id + ".tmp");
        regular(tmp);
        fs.unlinkSync(tmp);
      } catch {}
      delete s.job;
      s.failure = "A backup was interrupted. Retry to create a verified copy.";
      note(s, s.failure);
      store(s);
    }
    if (interrupted() || fs.existsSync(safe(root, ".local/art-operation.json")))
      return;
    const p = policy(root);
    if (p.frequency === "Disabled" || (s.next && new Date(s.next) > now()))
      return;
    const latest = inspect(s).find(
      (v) => v.directory === s.folder && v.available && !v.failed,
    );
    if (!latest || latest.source !== codec.source(root) || s.failure)
      return create("Automatic");
    s.next = schedule(p, now());
    note(s, "No changes since the last backup.");
    store(s);
  }
  function status() {
    const s = load(),
      p = policy(root),
      items = inspect(s);
    let problem = "";
    try {
      folder(root, s.folder, s.identity);
      fs.accessSync(s.folder, fs.constants.W_OK);
    } catch (e) {
      problem = reason(e);
    }
    const good = items.filter((v) => v.available && !v.failed),
      latest = good[0];
    if (interrupted())
      s.failure =
        "Restore interrupted. Stop editing. Download the latest Before restore ZIP and recover in a clean Studio copy.";
    const changed =
      interrupted() || !latest || latest.source !== codec.source(root);
    const important =
      changed &&
      latest?.important &&
      latest.important !== codec.important?.(root);
    const scheduled = p.frequency !== "Disabled";
    const overdue = scheduled && (!s.next || new Date(s.next) <= now());
    const recent =
      latest &&
      now() - new Date(latest.created) <=
        (p.frequency === "Weekly" ? 8 : 2) * 86400000;
    const trouble =
      s.failure ||
      items.some((v) => v.failed) ||
      items.some((v) => !v.available && v.directory === s.folder && !problem);
    const level =
      !latest || trouble
        ? "red"
        : problem ||
            overdue ||
            !recent ||
            important ||
            !good.some((v) => v.directory === s.folder) ||
            (changed &&
              (!scheduled || now() - new Date(latest.created) > 86400000))
          ? "amber"
          : "green";
    return {
      level,
      changed,
      problem,
      overdue,
      policy: p,
      enabled: s.consent === digest(p),
      folder: s.folder,
      isDefault: s.folder === local(root),
      next: scheduled ? s.next : null,
      items,
      log: s.log,
      failure: s.failure,
    };
  }
  function routes(app) {
    app.get("/protection", (_, res) => res.json(status()));
    app.get("/protection/download/:id", (req, res) => {
      const v = find(load(), req.params.id);
      res.attachment(v.name).send(bytes(v));
    });
    app.post("/protection/:action", async (req, res) => {
      const { action } = req.params,
        { id, label, confirm, token } = req.body;
      const picked =
        action === "choose" ? await (options.choose || choose)() : null;
      if (action === "create") {
        const item = create();
        return res.json({
          message: "Backup verified and saved in " + item.directory,
        });
      }
      const s = load();
      assert(!s.job, "Wait for the current backup.");
      let message = "";
      if (action === "choose" || action === "default" || action === "test") {
        if (action === "choose" && !picked)
          return res.json({ message: "Destination unchanged." });
        const dir =
          action === "choose"
            ? picked
            : action === "default"
              ? local(root)
              : s.folder;
        try {
          const identity = probe(
            root,
            dir,
            action === "test" ? s.identity : "",
            action === "default" || (!s.identity && action === "test"),
          );
          if (action !== "test") {
            s.folder = dir;
            s.next = null;
            s.consent = null;
          }
          s.identity = identity;
          message = "Destination tested successfully.";
        } catch (e) {
          note(s, reason(e));
          store(s);
          throw Error(reason(e));
        }
      } else if (action === "preview" || action === "settings") {
        const p = policySchema.parse(req.body.policy);
        const list = candidates(s, p).map((v) => v.name);
        const proof = digest([p, s.folder, s.identity, list]);
        if (action === "preview") return res.json({ list, token: proof });
        if (req.body.enable)
          assert(
            confirm === true && token === proof,
            "Review the retention preview again.",
          );
        s.consent = req.body.enable ? digest(p) : null;
        s.next = schedule(p, now());
        atomic(root, "protection.local", JSON.stringify(p));
        message = "Backup settings saved.";
      } else if (action === "open") {
        const v = id ? find(s, id) : null;
        const dir = v?.directory || s.folder;
        folder(root, dir, v?.identity || s.identity);
        execFile("explorer.exe", [dir], { windowsHide: true }, () => {});
        return res.json({
          message: "Requested the backup folder in Explorer.",
        });
      } else {
        const v = find(s, id);
        if (action === "label") {
          v.label = z.string().trim().max(90).parse(label);
          message = "Label saved.";
        } else if (action === "keep") {
          v.keep = z.boolean().parse(req.body.keep);
          message = v.keep
            ? "Kept forever."
            : "Eligible for removal under your policy.";
        } else if (action === "verify") {
          try {
            verify(v);
            message =
              "Verification passed. All records, settings and historical files checked.";
            s.failure = "";
          } catch (e) {
            v.failed = true;
            return failure(s, e);
          }
        } else if (action === "delete") {
          assert(
            confirm === true && req.body.name === v.name,
            "Confirm the exact backup first.",
          );
          remove(s, v);
          return res.json({ message: "Backup deleted." });
        } else throw Error("Unknown backup action.");
      }
      note(s, message);
      store(s);
      res.json({ message });
    });
  }
  // One writer across development and built servers sharing this library.
  function acquire() {
    fs.mkdirSync(safe(root, ".local"), { recursive: true });
    const lock = safe(root, ".local/studio-write.lock");
    const owner = process.pid + " " + randomUUID();
    if (fs.existsSync(lock)) {
      regular(lock);
      const value = fs.readFileSync(lock, "utf8");
      const pid = Number(value.split(" ")[0]);
      if (Number.isInteger(pid) && pid > 0) {
        try {
          process.kill(pid, 0);
        } catch (e) {
          if (e.code === "ESRCH" && fs.readFileSync(lock, "utf8") === value)
            fs.unlinkSync(lock);
        }
      }
    }
    try {
      fs.writeFileSync(lock, owner, { flag: "wx" });
    } catch (e) {
      if (e.code === "EEXIST")
        throw Error("Another Studio change is in progress. Retry shortly.");
      throw e;
    }
    return () => {
      if (fs.existsSync(lock) && fs.readFileSync(lock, "utf8") === owner)
        fs.unlinkSync(lock);
    };
  }
  function guard(req, res, next) {
    if (
      !(
        req.method === "POST" &&
        ![
          "/art/transfer",
          "/art/cancel",
          "/art/check",
          "/art/begin",
          "/art/path",
          "/art/zip",
          "/folder",
        ].includes(req.path)
      ) &&
      req.path !== "/backup"
    )
      return next();
    if (interrupted())
      throw Error(
        "Restore interrupted. Recover the latest Before restore ZIP in a clean Studio copy.",
      );
    const done = acquire();
    const release = () => {
      res.removeListener("close", release);
      res.removeListener("finish", release);
      done();
    };
    res.once("close", release);
    res.once("finish", release);
    next();
  }
  function start() {
    function run() {
      try {
        const done = acquire();
        try {
          tick();
        } finally {
          done();
        }
      } catch (e) {
        console.warn("Studio backup:", reason(e));
      }
    }
    run();
    return setInterval(run, 60000).unref();
  }
  function restored() {
    const s = load();
    s.consent = null;
    s.next = schedule(policy(root), now());
    note(s, "Studio restored. Automatic cleanup is off.");
    store(s);
  }
  return {
    guard,
    create,
    tick,
    status,
    routes,
    start,
    restored,
    download: (id) => bytes(find(load(), id)),
  };
}
