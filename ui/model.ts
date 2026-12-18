export type Row = {
  id: string;
  title: string;
  body: string;
  links: string[];
  requires?: string[];
  kind: string;
  decision: string;
  workflow: string;
  archived?: boolean;
  order?: number;
  boardOrder?: number;
  source?: string;
  updated?: string;
  date?: string;
  portrait?: string;
  nextAction?: string;
  supersedes?: string;
  conflict?: boolean;
  [k: string]: unknown;
};
export type ExportStatus = {
  version: string;
  stale: boolean;
  warning?: string;
  lastExport: { generated: string; count: number; briefCount: number } | null;
};
export type State = ExportStatus & {
  records: Row[];
  sources: string[];
  recoveryMessage: string | null;
  defaultMessage: string;
};
export const kinds =
  "idea note task decision question chapter story character location puzzle asset session".split(
    " ",
  );
export const decisions =
  "working proposed open mixed approved established historical rejected superseded".split(
    " ",
  );
export const flows = "ideas planned active paused review done unverified".split(
  " ",
);
export const fields: Record<string, string[]> = {
  decision: ["author", "date", "rationale", "supersedes"],
  puzzle: [
    "tools",
    "clues",
    "solution",
    "consequence",
    "retry",
    "accessibility",
    "unresolved",
  ],
  asset: ["artPath", "gamePath"],
  chapter: ["order"],
  session: ["date", "nextAction"],
  character: ["portrait"],
};
export const label = (s: string) =>
  s[0]?.toUpperCase() +
  s.slice(1).replace(/[A-Z]/g, (c) => " " + c.toLowerCase());
export const src = (name: string) =>
  "/api/source?name=" + encodeURIComponent(name);
export const art = (name: string) =>
  src("archive/docs/concepts/" + name + ".png");
export const day = () => new Date().toLocaleDateString("sv-SE");
export function blank(kind: string): Row {
  return {
    id: "",
    kind,
    title: "",
    body: "",
    links: [],
    decision: ["idea", "decision"].includes(kind)
      ? "proposed"
      : kind === "question"
        ? "open"
        : "working",
    workflow: kind === "session" ? "done" : "ideas",
    ...(["decision", "session"].includes(kind) ? { date: day() } : {}),
  };
}
export async function request(action: string, data?: unknown) {
  const response = await fetch(
    "/api/" + action,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Studio": "local" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!response.ok) throw Error(await response.text());
  return response.json();
}
export function related(a: Row, b: Row) {
  return a.links.includes(b.id) || b.links.includes(a.id);
}
