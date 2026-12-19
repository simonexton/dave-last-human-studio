export const budgets = {
  "small props": [1000, 5000, 1024],
  furniture: [5000, 15000, 2048],
  "camping equipment": [3000, 15000, 2048],
  vehicles: [20000, 60000, 2048],
  trees: [5000, 20000, 2048],
  buildings: [15000, 60000, 2048],
  characters: [15000, 40000, 2048],
  animals: [8000, 25000, 2048],
};
export const choices = {
  generationMethod: ["multi-view", "single-image", "text-to-3d", "Blender"],
  exportFormat: ["GLB", "FBX", "OBJ", "GLTF"],
  retopology: ["if_above_target", "always", "never"],
  topology: ["triangle", "quad"],
  textureResolution: [512, 1024, 2048, 4096, 8192],
  category: Object.keys(budgets),
};
function valid(value, key) {
  if (!value) throw Error("Check " + key + " in TRIPO.json.");
}
export function fields(value, keys) {
  valid(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).every((k) => keys.includes(k)),
    "fields",
  );
}
const text = (s, max) =>
  typeof s === "string" &&
  s.trim() &&
  s.length <= max &&
  !/[\x00-\x1f<>]/.test(s);
export function config(data, local = false) {
  fields(data, [
    "schemaVersion",
    "targetTriangles",
    "assetName",
    "notes",
    "suggestedFilename",
    "pbr",
    "rigging",
    "animation",
    ...Object.keys(choices),
    ...(local ? ["redMultiplier"] : []),
  ]);
  valid(data.schemaVersion === 1, "schemaVersion");
  for (const [k, list] of Object.entries(choices))
    if (k in data) valid(list.includes(data[k]), k);
  for (const k of ["pbr", "rigging", "animation"])
    if (k in data) valid(typeof data[k] === "boolean", k);
  if ("targetTriangles" in data) {
    const t = data.targetTriangles;
    fields(t, ["minimum", "maximum"]);
    valid(
      Number.isSafeInteger(t.maximum) &&
        t.maximum >= 1 &&
        t.maximum <= 100000000 &&
        (!("minimum" in t) ||
          (Number.isSafeInteger(t.minimum) &&
            t.minimum >= 0 &&
            t.minimum <= t.maximum)),
      "targetTriangles",
    );
  }
  if ("assetName" in data) valid(text(data.assetName, 120), "assetName");
  if ("suggestedFilename" in data)
    valid(
      text(data.suggestedFilename, 128) &&
        /^[\p{L}\p{N}][\p{L}\p{N} _'.-]*\.(glb|fbx|obj|gltf)$/iu.test(
          data.suggestedFilename,
        ) &&
        !/^(con|prn|aux|nul|com\d|lpt\d) *\./i.test(data.suggestedFilename) &&
        (!data.exportFormat ||
          data.suggestedFilename
            .toLowerCase()
            .endsWith("." + data.exportFormat.toLowerCase())),
      "suggestedFilename",
    );
  if ("notes" in data)
    valid(
      Array.isArray(data.notes) &&
        data.notes.length <= 16 &&
        data.notes.every((s) => text(s, 320)),
      "notes",
    );
  if (local && "redMultiplier" in data)
    valid(
      Number.isFinite(data.redMultiplier) &&
        data.redMultiplier > 1 &&
        data.redMultiplier <= 10,
      "redMultiplier",
    );
  return data;
}
export function parseConfig(bytes) {
  valid(bytes.length <= 32768, "size");
  return config(
    JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(bytes)),
  );
}
export function infer(dir) {
  const name = dir.split("/").pop().replace(/[_-]/g, " ");
  const rules = [
    ["furniture", /deck ?chair|furniture|bench|wardrobe|armchair/i],
    ["vehicles", /campervan|bicycle|vehicles?/i],
    ["trees", /\b(tree|oak|trees)\b/i],
    ["camping equipment", /\b(tent|camping stove)\b/i],
    ["buildings", /\b(cottage|building|buildings)\b/i],
  ];
  return (
    rules.find((rule) => rule[1].test(name))?.[0] ||
    dir
      .split("/")
      .reverse()
      .map((s) => s.toLowerCase())
      .find((s) => Object.hasOwn(budgets, s))
  );
}
export function recommend(
  dir,
  file = {},
  override = {},
  project = {},
  metadata = undefined,
) {
  const category = override.category || file.category || metadata || infer(dir);
  const [minimum, maximum, textureResolution] = budgets[category] || [];
  const defaults = {
    category,
    generationMethod: "multi-view",
    exportFormat: "GLB",
    retopology: "if_above_target",
    topology: "triangle",
    pbr: true,
    textureResolution,
    redMultiplier: 2,
    ...(maximum ? { targetTriangles: { minimum, maximum } } : {}),
  };
  const result = { ...defaults, ...project[category], ...file, ...override };
  if (!result.suggestedFilename)
    result.suggestedFilename =
      (dir
        .split("/")
        .pop()
        .replace(/_V\d+$/i, "")
        .replace(/[^a-zA-Z0-9 _-]/g, "")
        .replace(/^[^a-zA-Z0-9]+/, "")
        .slice(0, 95) || "Model") +
      "_Tripo." +
      result.exportFormat.toLowerCase();
  return result;
}
export function advice(count, s) {
  const max = s.targetTriangles?.maximum;
  if (count == null)
    return [
      "grey",
      "Unable to verify",
      "Studio could not verify the triangle count.",
    ];
  if (!max)
    return [
      "grey",
      "No target set",
      "Choose a category or set a triangle budget.",
    ];
  if (count <= max)
    return [
      "green",
      "Within target",
      "Your model is within the recommended triangle budget.",
    ];
  if (count >= max * s.redMultiplier)
    return [
      "red",
      "Significantly above target",
      "Optimisation recommended before game integration.",
    ];
  return [
    "amber",
    "Above target",
    s.retopology === "never"
      ? "Review the geometry before integration."
      : "Consider using Tripo Retopology to reduce this model.",
  ];
}
