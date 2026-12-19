// Shared by the local API, dashboard and dependency-free handoff.
export const categories = [
  "Characters & animals",
  "Trees & vegetation",
  "Buildings",
  "Village furniture",
  "Tools & inventory",
  "Vehicles",
  "Ground & materials",
  "Environment & scenery",
  "Interior props",
  "Food & drink",
  "Interactive objects",
  "Animations",
  "User interface",
  "Visual effects",
  "Audio",
  "Other",
];
const names = {
  "asset-camp-chair": "Camping Chair",
  "asset-camp-reception": "Campsite Reception",
  "asset-camp-props": "Campsite Props",
  "asset-pump-body": "Village water pump",
  "asset-pump-working-parts": "Pump mechanism",
  "asset-pump-trough": "Main pump trough",
  "asset-nigel-v2": "Nigel V2",
  "asset-grass-meadow": "Meadow grass",
  "asset-lane-surface": "Golden gravel",
  "asset-van-exterior": "Campervan exterior",
  "asset-tree-birch": "Birch tree",
  "asset-tree-oak-a": "Oak tree · first study",
  hero: "English Oak — Hero",
  thin: "English Oak — Thin",
};
export function nameOf(r) {
  if (r.displayName) return r.displayName;
  if (r.title.includes("_"))
    return (
      names[r.id] ||
      r.title.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
    );
  return (r.id === "hero" || r.id === "thin") &&
    r.title === "English Oak " + (r.id === "hero" ? "Hero" : "Thin")
    ? names[r.id]
    : r.title;
}
export function categoryOf(r) {
  if (r.assetCategory) return r.assetCategory;
  const key = r.id.replace(/^asset-/, "");
  const rules = [
    /^(dave-v|nigel-v)/,
    /^(tree-|hero$|thin$|birch-|fern|flower|grass|reeds|shrub|hedge|plate-5)/,
    /^(cottage|camp-reception|high-street|hill-dome|plate-3|plate-4)/,
    /^(barrel|bench|bollard|fingerpost|furniture|green-furniture|litter|memorial|noticeboard|postbox|street-lamp|telephone|village-stocks)/,
    /^(tools|duct|feather|spanner)/,
    /^(van-exterior|bicycle)/,
    /^(cobbles|flags|ground|paving|soil|lane)/,
    /^(sky|plate|visitor|valley|village-kit|fence|gate|wall|green-pond|post-|stile|distant)/,
    /^(camp-chair|camp-props|van-interior|van-tea|shop-props)/,
    /^biscuit/,
    /^(pump|nigel-trough|green-clock|van-radio)/,
    /^dave-motion/,
    /^(ui-|open-hand)/,
  ];
  return categories[rules.findIndex((re) => re.test(key))] || "Other";
}
export const imagePath = /\.(png|webp|jpe?g)$/i;
export const modelPath = /\.(glb|gltf|fbx|obj|blend)$/i;
export function role(p) {
  if (/\/animations\/|\/models\/characters\/dave\/.*\.tres$/i.test(p))
    return "Animation";
  if (modelPath.test(p))
    return /\.blend$/i.test(p)
      ? "Blender working file"
      : p.startsWith("Game/")
        ? "Godot model"
        : /optimised|optimized/i.test(p)
          ? "Optimised model"
          : "Source model";
  if (imagePath.test(p)) {
    if (
      /\/(materials?|textures?|maps?|uv|[^/]+\.fbm)\/|(?:^|[ _.\/-])(normal|roughness|metallic|metalness|rm|orm|ao|base[_ ]?color|albedo|uv|atlas|diffuse|opacity|displacement|specular)(?:[ _.-]|$)/i.test(
        p,
      )
    )
      return "Texture";
    if (/screenshots?|\/phase_|captures?/i.test(p)) return "Screenshot";
    if (/preview|render/i.test(p)) return "Preview";
    if (/reference|concept|^Art\/|^Game\/docs\//i.test(p)) return "Reference";
    return "Image";
  }
  if (/\.(wav|ogg|mp3|flac)$/i.test(p)) return "Audio";
  return /\.tscn$/i.test(p)
    ? "Godot scene"
    : /\.tres$/i.test(p)
      ? "Godot resource"
      : "Production file";
}
export function filesFor(r) {
  const paths = new Set();
  for (const [repo, key] of [
    ["Art", "art"],
    ["Game", "game"],
  ]) {
    for (const file of [r[key + "Path"], ...(r[key + "Files"] || [])])
      if (file) paths.add(repo + "/" + file);
  }
  const meta = new Map((r.media || []).map((f) => [f.path, f]));
  for (const p of meta.keys()) paths.add(p);
  return [...paths]
    .filter((p) => !r.unlinked?.includes(p))
    .map((path) => ({ path, role: role(path), ...meta.get(path) }));
}
export const isPicture = (f) =>
  imagePath.test(f.path) &&
  ["Reference", "Screenshot", "Preview"].includes(f.role);
export function pictures(r) {
  const rank = (f) =>
    f.path === r.cover
      ? 0
      : f.type === "Main concept"
        ? 1
        : f.role === "Reference"
          ? /front/i.test(f.type || f.path)
            ? 2
            : 3
          : f.role === "Screenshot"
            ? 4
            : 5;
  return filesFor(r)
    .filter(isPicture)
    .sort((a, b) => rank(a) - rank(b));
}
export const filters = [
  "All assets",
  "To create",
  "In progress",
  "In game",
  "Awaiting review",
  "Approved",
];
export function progress(r, check = {}) {
  const files = filesFor(r),
    review = r.appearanceReviews?.at(-1);
  const planning =
    r.decision === "historical" &&
    !r.appearanceReviews?.length &&
    !r.production &&
    !r.inEngine &&
    !r.visuallyApproved &&
    !files.length;
  const changed = check.changed ?? r.modelChanged;
  const approved =
    !!(review ? review.result === "Approved" : r.visuallyApproved) && !changed;
  const changes = review?.result === "Needs changes";
  const awaiting =
    !approved &&
    !changes &&
    (changed || r.workflow === "review" || r.reviewReady);
  const trouble = r.conflict || (check.missing ?? r.missingFiles)?.length;
  const started =
    files.length ||
    ["active", "paused", "done", "review"].includes(r.workflow) ||
    changes;
  const values = planning
    ? ["Planning list"]
    : [
        "All assets",
        ...(r.inEngine ? ["In game"] : []),
        ...(approved
          ? ["Approved"]
          : awaiting
            ? ["Awaiting review"]
            : changes || !r.inEngine
              ? [started ? "In progress" : "To create"]
              : []),
      ];
  if (trouble) values.push("Needs attention");
  return values;
}

export function descriptionOf(r) {
  if (r.assetDescription !== undefined) return r.assetDescription;
  const body =
    r.appearanceReviews?.length && ["hero", "thin"].includes(r.id)
      ? r.body.replace("Review paused.", "")
      : r.body;
  return body
    .split(/\n\n(?:Art files|Game files|Evidence |\*\*Earlier note|!\[)/)[0]
    .replace(/^`[\w-]+`\s*[·—]?\s*/, "");
}
