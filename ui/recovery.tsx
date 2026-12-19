import { GuidePanel } from "./artGuide";
import { useEffect, useRef, useState } from "react";
import {
  CircleCheck,
  Copy,
  Download,
  LoaderCircle,
  ExternalLink,
  Archive,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
} from "lucide-react";
import { ExportStatus, State, request } from "./model";

const documents = [
  [
    "START_NEW_CHAT.md",
    "Where we are, what we're working on and what to do next.",
  ],
  [
    "FULL_CONTEXT.md",
    "Our complete game design, development history, characters, world, puzzles and decisions.",
  ],
  [
    "ARTWORK_GUIDE.md",
    "Our established visual style and artwork production workflow.",
  ],
];
function Exports({
  data,
  refresh,
}: {
  data: State;
  refresh: () => Promise<void>;
}) {
  const [downloading, wait] = useState(false),
    [downloadError, report] = useState("");
  async function bundle() {
    wait(true);
    report("");
    try {
      const response = await fetch("/api/chat-documents");
      if (!response.ok) throw Error(await response.text());
      const link = document.createElement("a");
      link.download = "Dave-ChatGPT-documents.zip";
      link.href = URL.createObjectURL(await response.blob());
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 20000);
    } catch (e) {
      report("Could not download the ZIP. " + String(e));
    } finally {
      wait(false);
    }
  }
  const [status, setStatus] = useState<ExportStatus>(data);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const requestId = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    setStatus(data);
    setSuccess("");
    async function check() {
      if (busy.current || document.hidden) return;
      const id = ++requestId.current;
      try {
        const result = await request("export-status");
        if (id === requestId.current) {
          setStatus(result);
          setOffline(false);
        }
      } catch {
        if (id === requestId.current) setOffline(true);
      }
    }
    check();
    const interval = window.setInterval(check, 15000);
    window.addEventListener("focus", check);
    return () => {
      requestId.current++;
      window.clearInterval(interval);
      window.removeEventListener("focus", check);
    };
  }, [data]);

  async function generate() {
    if (busy.current) return;
    busy.current = true;
    ++requestId.current;
    setPending(true);
    report("");
    setSuccess("");
    setError("");
    try {
      const result = await request("export", { version: status.version });
      if (!result.ok || result.stale || !result.lastExport?.generated)
        throw Error("Studio could not verify the new documents.");
      setStatus(result);
      setOffline(false);
      setSuccess(result.lastExport.generated);
    } catch (e) {
      setError(
        "Could not update documents. Check that Studio is running and try Refresh documents again. " +
          String(e),
      );
      try {
        setStatus(await request("export-status"));
        setOffline(false);
      } catch {
        setOffline(true);
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const last = status.lastExport;
  return (
    <>
      <li>
        <h3>Update your project documents</h3>
        <div className="handoff-actions">
          <button
            className="primary"
            disabled={pending}
            aria-busy={pending}
            onClick={generate}
          >
            {pending ? (
              <LoaderCircle className="motion-safe:animate-spin" />
            ) : (
              <RefreshCw />
            )}
            {pending ? "Updating documents..." : "Refresh documents"}
          </button>
          <div aria-live="polite" className="export-summary">
            {offline ? (
              "Unable to check export status"
            ) : status.stale ? (
              "Documents need updating"
            ) : (
              <span className="handoff-good">
                <CircleCheck /> Documents current
              </span>
            )}
            {last ? (
              <small>
                Last updated ·{" "}
                <time dateTime={last.generated}>
                  {new Date(last.generated).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "medium",
                  })}
                </time>{" "}
                · {last.count} records in full · {last.briefCount} in brief
              </small>
            ) : (
              <small>No successful export recorded yet.</small>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="handoff-error">
            {error}
          </p>
        )}
        {status.stale && (
          <p role="status" className="handoff-caution">
            {status.warning ||
              (last
                ? "Your Studio has changed since the last export. Refresh your documents before starting a new chat."
                : "Choose Refresh documents to prepare your download.")}
          </p>
        )}
        {success &&
          success === last?.generated &&
          !status.stale &&
          !offline && (
            <p role="status" className="handoff-good">
              <CircleCheck /> Documents successfully updated.
            </p>
          )}
      </li>
      <li>
        <h3>Download and upload your documents</h3>
        <div className="handoff-actions">
          <button
            className="primary"
            disabled={downloading || pending || status.stale || offline}
            onClick={bundle}
          >
            <Archive />
            {downloading ? "Preparing ZIP..." : "Download all three documents"}
          </button>
          <a
            className="link"
            href="https://chatgpt.com/"
            rel="noopener noreferrer"
            target="_blank"
          >
            Open ChatGPT <ExternalLink />
          </a>
        </div>
        {downloadError && (
          <p role="alert" className="handoff-error">
            {downloadError}
          </p>
        )}
        <p>
          Open a new ChatGPT conversation. Attach all three Markdown files. If
          you downloaded the ZIP, extract it first.
        </p>
        <div className="handoff-downloads">
          {documents.map(([name, description]) => (
            <div key={name}>
              <a
                className="outlineBtn"
                download={name}
                href={
                  name === "ARTWORK_GUIDE.md"
                    ? "/api/export-guide"
                    : "/api/export/" + name
                }
              >
                <Download />
                {name}
              </a>
              <p>{description}</p>
            </div>
          ))}
        </div>
        <GuidePanel status={data} refresh={refresh} />
        <p className="handoff-note">
          These documents contain private project details and story spoilers.
          You choose when to attach them. Studio never uploads them
          automatically.
        </p>
      </li>
    </>
  );
}

function Message({
  data,
  refresh,
}: {
  data: State;
  refresh: () => Promise<void>;
}) {
  const saved = data.recoveryMessage ?? data.defaultMessage;
  const [draft, setDraft] = useState<string>();
  const editedFrom = useRef(data.recoveryMessage);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const editing = draft !== undefined;
  function clear() {
    setNotice("");
    setError("");
  }
  async function copy() {
    clear();
    try {
      await navigator.clipboard.writeText(draft ?? saved);
      setNotice("Message copied. Paste this into your new ChatGPT chat.");
    } catch {
      setError(
        "Clipboard access failed. The message is selected. Use Ctrl+C or your device’s Copy command.",
      );
      requestAnimationFrame(() => {
        field.current?.focus();
        field.current?.select();
      });
    }
  }
  async function save(value: string | null) {
    if (
      value === null &&
      !window.confirm(
        "Replace your customised starting message with the Studio default?",
      )
    )
      return;
    setSaving(true);
    clear();
    try {
      await request("message", {
        version: data.version,
        previous: editing ? editedFrom.current : data.recoveryMessage,
        message: value,
      });
      await refresh();
      setDraft(undefined);
      setNotice(
        value === null
          ? "Default message restored."
          : "Starting message saved.",
      );
    } catch (e) {
      setError("Could not save the starting message. " + String(e));
    } finally {
      setSaving(false);
    }
  }
  return (
    <li>
      <h3>Copy your starting message</h3>
      <p>
        Paste this message into the chat with your three attachments, then send
        it.
      </p>
      <div className="handoff-actions">
        <button className="primary" onClick={copy} disabled={saving}>
          <Copy /> Copy message
        </button>
        {!editing && (
          <>
            <button
              className="outlineBtn"
              disabled={saving}
              onClick={() => {
                clear();

                editedFrom.current = data.recoveryMessage;
                setDraft(saved);
                requestAnimationFrame(() => field.current?.focus());
              }}
            >
              <Pencil />
              Edit message
            </button>
          </>
        )}
      </div>
      {notice && (
        <p role="status" className="handoff-good">
          <CircleCheck />
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="handoff-error">
          {error}
        </p>
      )}
      <div id="recovery-message">
        <textarea
          ref={field}
          aria-label="Starting message"
          readOnly={!editing || saving}
          value={draft ?? saved}
          maxLength={50000}
          rows={12}
          onChange={(e) => {
            clear();
            setDraft(e.target.value);
          }}
        />
        <div className="handoff-actions">
          {editing && (
            <>
              <button
                disabled={saving || !draft.trim()}
                className="primary"
                onClick={() => save(draft)}
              >
                <Save /> Save changes
              </button>
              <button
                className="outlineBtn"
                disabled={saving}
                onClick={() => {
                  clear();
                  setDraft(undefined);
                }}
              >
                Cancel
              </button>
            </>
          )}
          {(data.recoveryMessage !== null || editing) && (
            <button
              className="link"
              disabled={saving}
              onClick={() => save(null)}
            >
              <RotateCcw /> Restore default message
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export function Recovery(props: { data: State; refresh: () => Promise<void> }) {
  return (
    <section className="stack recovery">
      <h2>Start a new ChatGPT conversation</h2>
      <p>
        If your ChatGPT conversation becomes too long, is lost, or you simply
        want a fresh start, follow these three steps to continue developing
        Dave: Last Human.
      </p>
      <ol className="recovery-steps">
        <Exports {...props} />
        <Message {...props} />
      </ol>
    </section>
  );
}
