export type Row = {
  verifiedPaths?: string[];
  assetDescription?: string;
  assetCategory?: string;
  displayName?: string;
  assetNotes?: string;
  tags?: string[];
  variantGroup?: string;
  preferred?: boolean;
  cover?: string;
  media?: Media[];
  unlinked?: string[];
  appearanceReviews?: Review[];
  inEngine?: boolean;
  visuallyApproved?: boolean;
  reviewReady?: boolean;
  production?: boolean;
  missingFiles?: string[];
  modelChanged?: boolean;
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
  ideaCategory?: string;
  ideaStage?: "new" | "exploring" | "parked";
  created?: string;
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
    ...(kind === "asset"
      ? {
          source: "Simon — Asset Library",
          assetCategory: "Other",
          conflict: false,
          requires: [],
        }
      : {}),
    ...(kind === "idea"
      ? {
          source: "Simon — Quick capture",
          conflict: false,
          requires: [],
          ideaCategory: "Uncategorised",
        }
      : {}),
    decision: ["idea", "decision", "asset"].includes(kind)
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
export const category = (r: Row) => r.ideaCategory || "Uncategorised";
export function categories(rows: Row[]) {
  return [
    ...new Set([
      ..."Gameplay|Fun interactions|Humour|Characters|Nigel|Story|Puzzles|Repairs|Locations|Environment|Wildlife|Tools and inventory|Campervan|Collectables|Rewards|Dialogue|Easter eggs|Audio|Visual design|Quality of life|Future possibilities|Uncategorised".split(
        "|",
      ),
      ...rows.filter((r) => r.kind === "idea").map(category),
    ]),
  ];
}
export const agreed = (r: Row) =>
  ["approved", "established"].includes(r.decision);
export const taskFor = (r: Row, rows: Row[]) =>
  rows
    .filter((b) => b.kind === "task" && related(r, b))
    .sort((a, b) => Number(!!a.archived) - Number(!!b.archived))[0];
export function status(r: Row, rows: Row[]) {
  if (["rejected", "historical", "superseded"].includes(r.decision))
    return label(r.decision);
  if (r.ideaStage === "parked") return "Parked";
  const task = taskFor(r, rows);
  if ((task && !task.archived) || r.workflow === "planned") return "Planned";
  if (agreed(r)) return "Approved";
  return r.ideaStage === "exploring" ? "Exploring" : "New idea";
}
export function searchable(r: Row, rows: Row[]) {
  return [
    r.title,
    r.body,
    ...(r.kind === "idea"
      ? [
          category(r),
          status(r, rows),
          ...rows.filter((x) => related(r, x)).map((x) => x.title),
        ]
      : []),
  ]
    .join(" ")
    .toLowerCase();
}
export function confirmApproval(r: Row) {
  return confirm(
    "Approve “" +
      r.title +
      "”? Agree that this idea should be included in the game. This leaves development progress unchanged.",
  );
}
export type Media = {
  path: string;
  role: string;
  original?: string;
  caption?: string;
  type?: string;
  source?: string;
  lighting?: string;
  stage?: string;
  reviewNotes?: string;
  captured?: string;
  uploaded?: string;
  sha256?: string;
};
export type Review = {
  result: string;
  date?: string;
  notes?: string;
  reviewer?: string;
  version?: string;
  screenshots?: string[];
};
