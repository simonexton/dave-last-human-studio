import sharp from "sharp";
import { validateFile, MiB } from "./production-files.mjs";
import { hash } from "./scripts/library.mjs";
const cache = new Map();
const check = (ok) => {
  if (!ok) throw Error("Unable to verify");
};
const int = (n) => Number.isSafeInteger(n) && n >= 0;
function at(list, i) {
  check(Array.isArray(list) && int(i) && list[i]);
  return list[i];
}
async function geometry(doc, bin, start, read) {
  check(
    bin &&
      bin % 4 === 0 &&
      doc.buffers.length === 1 &&
      !doc.extensionsRequired?.length,
  );
  for (const k of [
    "nodes",
    "scenes",
    "accessors",
    "bufferViews",
    "materials",
    "textures",
    "animations",
    "skins",
    "images",
  ]) {
    if (doc[k] !== undefined) check(Array.isArray(doc[k]));
  }
  const view = (i) => {
    const v = at(doc.bufferViews, i),
      offset = v.byteOffset ?? 0;
    check(
      v.buffer === 0 &&
        !v.extensions?.EXT_meshopt_compression &&
        int(offset) &&
        int(v.byteLength) &&
        v.byteLength > 0 &&
        offset + v.byteLength <= doc.buffers[0].byteLength,
    );
    return { ...v, offset };
  };
  const accessor = (i, index) => {
    const a = at(doc.accessors, i),
      v = view(a.bufferView),
      offset = a.byteOffset ?? 0;
    const width = index ? { 5121: 1, 5123: 2, 5125: 4 }[a.componentType] : 12;
    const stride = v.byteStride ?? width;
    check(
      width &&
        int(a.count) &&
        a.count > 0 &&
        !a.sparse &&
        int(offset) &&
        int(stride) &&
        stride >= width &&
        (!index || stride === width) &&
        stride <= 252 &&
        (index
          ? a.type === "SCALAR"
          : a.type === "VEC3" && a.componentType === 5126) &&
        (offset + v.offset) % (index ? width : 4) === 0 &&
        offset + (a.count - 1) * stride + width <= v.byteLength,
    );
    return { count: a.count, width, offset: v.offset + offset };
  };
  let vertices = 0,
    unique = 0,
    preview = !doc.skins?.length && start - 28 <= 4000000;
  let remaining = 64 * MiB;
  const meshes = doc.meshes.map((m) => {
    check(Array.isArray(m.primitives) && m.primitives.length);
    let total = 0;
    for (const p of m.primitives) {
      check(!p.extensions?.KHR_draco_mesh_compression);
      const positions = accessor(p.attributes.POSITION, false);
      vertices += positions.count;
      let n = positions.count;
      if (p.indices !== undefined) {
        const idx = accessor(p.indices, true);
        n = idx.count;
        remaining -= n * idx.width;
        check(remaining >= 0);
        const indices = read(n * idx.width, start + idx.offset);
        for (let j = 0; j < indices.length; j += idx.width)
          check(indices.readUIntLE(j, idx.width) < positions.count);
      }
      if (p.material !== undefined) at(doc.materials, p.material);
      const mode = p.mode ?? 4;
      check(int(mode) && mode <= 6);
      if (
        mode !== 4 ||
        p.indices === undefined ||
        p.attributes.NORMAL === undefined ||
        !doc.scenes?.length
      )
        preview = false;
      if (mode === 4) {
        check(n % 3 === 0);
        total += n / 3;
      } else if (mode === 5 || mode === 6) {
        check(n >= 3);
        total += n - 2;
      }
    }
    unique += total;
    return total;
  });
  const nodes = doc.nodes || [];
  const parents = new Set();
  for (const node of nodes) {
    check(
      !node.extensions?.EXT_mesh_gpu_instancing &&
        Array.isArray(node.children ?? []),
    );
    if (node.mesh !== undefined) at(doc.meshes, node.mesh);
    if (node.skin !== undefined) at(doc.skins, node.skin);
    for (const child of node.children || []) {
      at(nodes, child);
      check(!parents.has(child));
      parents.add(child);
    }
  }
  function sum(roots, all) {
    check(Array.isArray(roots));
    const seen = new Set(),
      todo = [...roots];
    let count = 0,
      instances = 0;
    while (todo.length) {
      const i = todo.pop(),
        node = at(nodes, i);
      check(!seen.has(i));
      seen.add(i);
      if (node.mesh !== undefined) {
        count += meshes[node.mesh];
        instances++;
      }
      for (const child of node.children || []) todo.push(child);
    }
    if (all) check(seen.size === nodes.length);
    return { count, instances };
  }
  const roots = nodes.map((_, i) => i).filter((i) => !parents.has(i));
  const all = sum(roots, true);
  let scene = all;
  if (doc.scenes?.length) {
    check(doc.scene !== undefined || doc.scenes.length === 1);
    scene = sum(at(doc.scenes, doc.scene ?? 0).nodes || [], false);
  } else check(doc.scene === undefined);
  check(
    scene.instances > 0 && int(scene.count) && int(vertices) && int(unique),
  );
  const dimensions = new Set();
  let unknown = false,
    bytes = 0;
  const sources = new Set((doc.textures || []).map((t) => t.source));
  for (const i of sources) {
    try {
      const image = at(doc.images, i);
      check(
        !image.uri &&
          ["image/png", "image/jpeg", "image/webp"].includes(image.mimeType),
      );
      const v = view(image.bufferView);
      bytes += v.byteLength;
      check(bytes <= 32 * MiB && sources.size <= 32);
      const meta = await sharp(read(v.byteLength, start + v.offset), {
        limitInputPixels: 48000000,
      }).metadata();
      check(
        meta.width &&
          meta.height &&
          ["png", "jpeg", "webp"].includes(meta.format),
      );
      dimensions.add(meta.width + " × " + meta.height);
    } catch {
      unknown = true;
    }
  }
  if (unknown) dimensions.add("Unable to verify");
  return {
    triangles: scene.count,
    unique,
    vertices,
    meshes: meshes.length,
    instances: scene.instances,
    materials: doc.materials?.length || 0,
    textures: [...dimensions].join(", ") || "No textures",
    animation: !!doc.animations?.length,
    rigging: !!doc.skins?.length,
    preview: preview && scene.count <= 2000000,
  };
}
export async function inspect({ file, st }) {
  const key = hash(
    JSON.stringify([file, st.ino, st.size, st.ctimeMs, st.mtimeMs]),
  );
  if (!cache.has(key)) {
    if (cache.size >= 256) cache.delete(cache.keys().next().value);
    const task =
      st.size <= 1024 * MiB
        ? validateFile(file, "model.glb", st.size, geometry).catch(() => ({}))
        : Promise.resolve({});
    cache.set(key, task);
  }
  const info = await cache.get(key);
  return {
    ...info,
    size: st.size,
    preview: !!info.preview && st.size <= 64 * MiB,
  };
}
