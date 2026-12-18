import { useEffect, useRef, useState } from "react";
import {
  CircleCheck,
  Copy,
  Download,
  LoaderCircle,
  LockKeyhole,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
} from "lucide-react";
import { ExportStatus, State, request } from "./model";

const documents = [
  [
    "START_NEW_CHAT.md",
    "A concise introduction to the project, current development status and immediate priorities.",
  ],
  [
    "FULL_CONTEXT.md",
    "The comprehensive game design and development reference containing your recorded Studio knowledge.",
  ],
];

function Exports({ data }: { data: State }) {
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
      setError("Could not refresh exports. " + String(e));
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
        <h3>Refresh your Studio exports</h3>
        <p>
          Generate the latest documents containing your recorded game design,
          story, characters, decisions, development history and current
          priorities.
        </p>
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
            {pending ? "Refreshing exports…" : "Refresh exports"}
          </button>
          <div aria-live="polite" className="export-summary">
            {offline ? (
              "Unable to check export status"
            ) : status.stale ? (
              "Exports outdated"
            ) : (
              <span className="handoff-good">
                <CircleCheck /> Exports current
              </span>
            )}
            {last ? (
              <small>
                Last successful export ·{" "}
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
                : "Refresh exports to generate both documents.")}
          </p>
        )}
        {success &&
          success === last?.generated &&
          !status.stale &&
          !offline && (
            <p role="status" className="handoff-good">
              <CircleCheck /> Exports refreshed successfully. Your latest Studio
              records are ready to share with ChatGPT.
            </p>
          )}
        <p className="handoff-note">
          Refreshing rebuilds both documents from existing Studio data. It does
          not import ChatGPT conversations or changes from Game or Art.
        </p>
      </li>
      <li>
        <h3>Download both documents</h3>
        <div className="handoff-downloads">
          {documents.map(([name, description]) => (
            <div key={name}>
              <a
                className="outlineBtn"
                download={name}
                href={"/api/export/" + name}
              >
                <Download />
                {name}
              </a>
              <p>{description}</p>
            </div>
          ))}
        </div>
        <p className="handoff-note flex items-center gap-2">
          <LockKeyhole /> Both documents contain private development information
          and story spoilers. Attach both to your new ChatGPT conversation.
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
  const [open, setOpen] = useState(false);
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
      setNotice("Message copied to clipboard.");
    } catch {
      setOpen(true);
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
        "Replace your customised recovery message with the Studio default?",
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
          : "Recovery message saved.",
      );
    } catch (e) {
      setError("Could not save the recovery message. " + String(e));
    } finally {
      setSaving(false);
    }
  }
  return (
    <li>
      <h3>Copy and send your recovery message</h3>
      <p>
        Paste this message into your new ChatGPT conversation alongside both
        documents, then send it. ChatGPT will use your Studio records to
        understand the project and help you continue development.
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
                setOpen(true);
                editedFrom.current = data.recoveryMessage;
                setDraft(saved);
                requestAnimationFrame(() => field.current?.focus());
              }}
            >
              <Pencil />
              Edit message
            </button>
            <button
              className="link"
              aria-expanded={open}
              aria-controls="recovery-message"
              onClick={() => setOpen(!open)}
            >
              {open ? "Hide message" : "Show message"}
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
      <div hidden={!open} id="recovery-message">
        <textarea
          ref={field}
          aria-label="Recovery message"
          readOnly={!editing || saving}
          value={draft ?? saved}
          maxLength={50000}
          rows={13}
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
      <h2>Continue in a new ChatGPT conversation</h2>
      <p>
        If your existing ChatGPT conversation becomes too long, is lost or you
        simply want to start a fresh conversation, follow these steps to bring
        ChatGPT up to date with Dave Last Human.
      </p>
      <ol className="recovery-steps">
        <Exports data={props.data} />
        <li>
          <h3>Start a new ChatGPT conversation</h3>
          <p>
            Open ChatGPT and start a new conversation, preferably within your
            existing Dave Last Human project.
          </p>
          <p>
            Attach both downloaded Markdown documents to the new conversation
            before sending your message.
          </p>
        </li>
        <Message {...props} />
      </ol>
    </section>
  );
}
