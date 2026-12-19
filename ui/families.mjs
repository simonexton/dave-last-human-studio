export const key = (p) => p.normalize("NFC").toLowerCase();
export const inside = (p, base) =>
  key(p) === key(base) || key(p).startsWith(key(base) + "/");
export const versionOf = (p) => {
  const m = /^(.+)_v([1-9]\d{0,8})$/i.exec(p);
  return m ? { stem: m[1], family: key(m[1]), number: Number(m[2]) } : null;
};
export function families(items, packages) {
  const byFamily = new Map();
  for (const v of items) {
    const version = versionOf(v.path);
    if (!version || !packages.has(v.path) || v.kind !== "Folder") continue;
    if (!byFamily.has(version.family)) byFamily.set(version.family, []);
    byFamily.get(version.family).push(v);
  }
  const result = new Map();
  for (const versions of byFamily.values()) {
    versions.sort(
      (a, b) => versionOf(b.path).number - versionOf(a.path).number,
    );
    const active = versions.filter((v) => !v.archived);
    const current = active.find((v) => v.current) || active[0];
    const group = { versions, active, current };
    for (const v of versions) result.set(v.path, group);
  }
  return result;
}
export function nextVersion(p, paths) {
  const stem = versionOf(p)?.stem || p;
  let n = versionOf(p)?.number || 1;
  for (const name of paths) {
    const v = versionOf(name);
    if (v?.family === key(stem)) n = Math.max(n, v.number);
  }
  if (n >= 999999999) throw Error("Choose a shorter version number.");
  return stem + "_V" + (n + 1);
}
export function suffix(name) {
  return name.match(/(?:_\d+(?:\.\d+)+)?(?:_V\d+)?$/i)?.[0] || "";
}
