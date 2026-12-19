import { useEffect, useState } from "react";
import { request } from "./model";
import { Modal } from "./parts";
export function UseGuide({ body }: { body: string }) {
  const [confirm, ask] = useState(false),
    [msg, show] = useState(""),
    [previous, set] = useState<string | null>(null);
  const [current, active] = useState<boolean>();
  useEffect(() => {
    let live = true;
    request("art-guide")
      .then((r) => {
        if (live) active(r.guides.at(-1) === body);
      })
      .catch(() => {
        if (live) active(false);
      });
    return () => {
      live = false;
    };
  }, [body]);
  async function prepare() {
    try {
      const latest = (await request("art-guide")).guides.at(-1) ?? null;
      if (latest === body) {
        active(true);
        return;
      }
      set(latest);
      ask(true);
    } catch (e) {
      show(String(e));
    }
  }
  async function save() {
    try {
      await request("art/guide", { text: body, previous });
      ask(false);
      active(true);
      show("Studio artwork guide saved. Handoff exports updated.");
    } catch (e) {
      show(String(e));
    }
  }
  return (
    <>
      {current === undefined ? (
        <small>Checking Studio artwork guide…</small>
      ) : current ? (
        <b className="handoff-good">Current Studio artwork guide</b>
      ) : confirm ? (
        <div className="guideConfirm stack">
          <b>Make this Studio’s artwork guide?</b>
          <p>
            Review the original Markdown below. Choose only general creative
            guidance without secrets, local paths or asset-specific tasks.
            Future handoffs will include this reference. Studio keeps previous
            versions and leaves the original file in Art.
          </p>
          <pre className="guideSource">{body}</pre>
          <div className="filters">
            <button className="primary" onClick={save}>
              Confirm artwork guide
            </button>
            <button className="link" onClick={() => ask(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button className="outlineBtn self-start" onClick={prepare}>
          Use as Studio artwork guide
        </button>
      )}
      {msg && <p role="status">{msg}</p>}
    </>
  );
}
export function GuidePanel({
  refresh,
  status,
}: {
  status: object;
  refresh: () => Promise<void>;
}) {
  const [standard, template] = useState("");
  const [versions, set] = useState<string[]>([]),
    [version, pick] = useState(0),
    [draft, write] = useState<string>(),
    [msg, show] = useState(""),
    [confirm, ask] = useState(false);
  const current = versions.at(-1);
  useEffect(() => {
    request("art-guide")
      .then((r) => {
        template(r.standardGuide);
        set(r.guides);
        pick(r.guides.length - 1);
      })
      .catch((e) => show(String(e)));
  }, [status]);
  async function save() {
    try {
      await request("art/guide", { previous: current ?? null, text: draft });
      set([...versions, draft!]);
      pick(versions.length);
      write(undefined);
      show("Guide saved and exports updated.");
      await refresh();
    } catch (e) {
      show(String(e));
      ask(false);
    }
  }
  return (
    <div className="guidePanel stack">
      {standard && (
        <div className="filters">
          <p>
            {current
              ? "Your saved Studio artwork guide is included."
              : "No custom artwork guide is saved yet. The download includes Studio’s general artwork standards."}
          </p>
          <button
            className="link"
            onClick={() => {
              pick(versions.length - 1);
              write(current ?? standard);
              ask(false);
              show("");
            }}
          >
            {current ? "Review or edit guide" : "Set up artwork guide"}
          </button>
        </div>
      )}
      {draft !== undefined && (
        <Modal close={() => write(undefined)}>
          <div className="stack">
            <h2>Studio artwork guide</h2>
            {!confirm ? (
              <>
                {current ? (
                  <label>
                    Saved version
                    <select
                      value={version}
                      onChange={(e) => {
                        pick(+e.target.value);
                        write(versions[+e.target.value]);
                      }}
                    >
                      {versions.map((_, i) => (
                        <option key={i} value={i}>
                          Version {i + 1}
                          {i === versions.length - 1 ? " · current" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p>
                    Review these general standards and edit them if needed. Save
                    only project-wide guidance. Individual asset instructions
                    belong in the package’s CODEX.md.
                  </p>
                )}
                <textarea
                  aria-label="Artwork guide"
                  rows={12}
                  value={draft}
                  onChange={(e) => write(e.target.value)}
                />
                <button
                  className="primary"
                  disabled={!draft.trim() || draft === current}
                  onClick={() => ask(true)}
                >
                  Preview changes
                </button>
              </>
            ) : (
              <>
                <p>
                  Use this reference for future handoffs? Previous versions will
                  be preserved.
                </p>
                <pre>{draft}</pre>
                <button className="primary" onClick={save}>
                  Confirm artwork guide
                </button>
                <button className="link" onClick={() => ask(false)}>
                  Back to edit
                </button>
              </>
            )}
            {msg && <p>{msg}</p>}
          </div>
        </Modal>
      )}
      {msg && draft === undefined && <p role="status">{msg}</p>}
    </div>
  );
}
