// Read-only WebGL preview for embedded, uncompressed static GLB triangles.
// No external URIs, animation playback, shader extensions or scene scripts.
export async function loadModel(canvas, url, signal) {
  const response = await fetch(url, { signal });
  if (
    !response.ok ||
    Number(response.headers.get("Content-Length")) > 64 * 1024 * 1024
  )
    throw Error("Preview unavailable for this file size.");
  const bytes = await response.arrayBuffer(),
    view = new DataView(bytes);
  const u32 = (i) => view.getUint32(i, true);
  const jsonSize = u32(12),
    offset = 28 + jsonSize;
  if (
    u32(0) !== 0x46546c67 ||
    u32(4) !== 2 ||
    jsonSize > 4000000 ||
    u32(offset - 4) !== 0x004e4942
  )
    throw Error("Unsupported GLB format.");
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, 20, jsonSize)),
  );
  if (
    doc.extensionsRequired?.length ||
    doc.skins?.length ||
    doc.buffers.length !== 1 ||
    doc.buffers[0].uri
  )
    throw Error(
      "Rigged, compressed or external models are available as downloads.",
    );
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl)
    throw Error("WebGL 2 unavailable. Download the model for inspection.");
  const program = gl.createProgram();
  function shader(kind, src) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error("Graphics setup failed.");
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 uv;
 uniform mat4 world,camera;
 out vec2 coord;
 out vec3 n;
 void main(){
 gl_Position=camera*world*vec4(position,1.);
 n=normalize(transpose(inverse(mat3(world)))*normal);
 coord=uv;
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 uniform sampler2D diffuse;
 uniform vec4 base;
 in vec2 coord;in vec3 n;out vec4 color;
 void main(){
 vec4 c=texture(diffuse,coord)*base;
 if(c.a<.4)discard;
 float lighting=.65+.42*max(0.,dot(normalize(n),normalize(vec3(-.45,.8,.55))));
 color=vec4(c.rgb*lighting,1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error("Graphics setup failed.");
  gl.useProgram(program);
  const uniform = (n) => gl.getUniformLocation(program, n);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bytes, offset), gl.STATIC_DRAW);
  const draws = [],
    visited = new Set(),
    lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  const textures = new Map();
  let triangles = 0;
  async function texture(idx) {
    if (textures.has(idx)) return textures.get(idx);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (idx !== undefined) {
      const image = doc.images[doc.textures[idx].source],
        v = doc.bufferViews[image.bufferView];
      if (
        !v ||
        !["image/png", "image/jpeg", "image/webp"].includes(image.mimeType) ||
        textures.size > 12
      )
        throw Error("Unsupported material.");
      const part = bytes.slice(
        offset + (v.byteOffset || 0),
        offset + (v.byteOffset || 0) + v.byteLength,
      );
      const bitmap = await createImageBitmap(
        new Blob([part], { type: image.mimeType }),
      );
      if (bitmap.width * bitmap.height > 16777216) {
        bitmap.close();
        throw Error("Large material. Download for inspection.");
      }
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        bitmap,
      );
      bitmap.close();
    } else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([255, 255, 255, 255]),
      );
    gl.generateMipmap(gl.TEXTURE_2D);
    textures.set(idx, t);
    return t;
  }
  function accessor(idx) {
    const a = doc.accessors[idx],
      v = doc.bufferViews[a.bufferView];
    if (!v || v.buffer !== 0 || a.sparse) throw Error("Unsupported geometry.");
    return {
      ...a,
      offset: (v.byteOffset || 0) + (a.byteOffset || 0),
      stride: v.byteStride || 0,
    };
  }
  async function visit(index, parent) {
    if (signal.aborted || visited.has(index) || visited.size > 500)
      throw Error("Invalid scene.");
    visited.add(index);
    const node = doc.nodes[index];
    let local = new DOMMatrix(node.matrix);
    if (!node.matrix) {
      local.translateSelf(...(node.translation || [0, 0, 0]));
      if (node.rotation) {
        const [x, y, z, w] = node.rotation;
        local.rotateAxisAngleSelf(
          x,
          y,
          z,
          (2 * Math.acos(Math.max(-1, Math.min(1, w))) * 180) / Math.PI,
        );
      }
      local.scaleSelf(...(node.scale || [1, 1, 1]));
    }
    const world = parent.multiply(local);
    if (node.mesh !== undefined)
      for (const part of doc.meshes[node.mesh].primitives) {
        if (
          (part.mode ?? 4) !== 4 ||
          part.indices === undefined ||
          part.attributes.NORMAL === undefined
        )
          throw Error("Only indexed triangles with normals can be previewed.");
        const a = accessor(part.attributes.POSITION),
          indices = accessor(part.indices);
        if (
          !a.min ||
          !a.max ||
          !Number.isSafeInteger(indices.count) ||
          (triangles += indices.count / 3) > 2000000 ||
          draws.length > 500
        )
          throw Error("Model too complex for this preview.");
        for (const x of [a.min[0], a.max[0]])
          for (const y of [a.min[1], a.max[1]])
            for (const z of [a.min[2], a.max[2]]) {
              const p = world.transformPoint({ x, y, z });
              [p.x, p.y, p.z].forEach((v, i) => {
                lo[i] = Math.min(lo[i], v);
                hi[i] = Math.max(hi[i], v);
              });
            }
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        for (const [slot, key] of [
          "POSITION",
          "NORMAL",
          "TEXCOORD_0",
        ].entries()) {
          if (part.attributes[key] === undefined) continue;
          const v = accessor(part.attributes[key]);
          gl.enableVertexAttribArray(slot);
          gl.vertexAttribPointer(
            slot,
            slot === 2 ? 2 : 3,
            v.componentType,
            !!v.normalized,
            v.stride,
            v.offset,
          );
        }
        // WebGL requires a separate element-array buffer.
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, element);
        const mat = doc.materials?.[part.material]?.pbrMetallicRoughness;
        const tex = await texture(mat?.baseColorTexture?.index);
        draws.push({
          world,
          vao,
          indices,
          tex,
          color: mat?.baseColorFactor || [1, 1, 1, 1],
        });
      }
    for (const child of node.children || []) await visit(child, world);
  }
  const element = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, element);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint8Array(bytes, offset),
    gl.STATIC_DRAW,
  );
  for (const index of doc.scenes[doc.scene || 0].nodes)
    await visit(index, new DOMMatrix());
  const span = Math.max(...hi.map((v, i) => v - lo[i]));
  if (!Number.isFinite(span) || span <= 0) throw Error("Empty model.");
  const centre = hi.map((v, i) => -(v + lo[i]) / 2);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.95, 0.94, 0.91, 1);
  return (yaw, pitch, zoom) => {
    const w = (canvas.width = Math.max(
        1,
        Math.floor(canvas.clientWidth * 1.5),
      )),
      h = (canvas.height = Math.max(1, Math.floor(canvas.clientHeight * 1.5)));
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const s = (1.74 * zoom) / span;
    const camera = new DOMMatrix()
      .scaleSelf(s * Math.min(1, h / w), s * Math.min(1, w / h), -0.6 / span)
      .rotateSelf(pitch, yaw, 0)
      .translateSelf(...centre);
    gl.uniformMatrix4fv(uniform("camera"), false, camera.toFloat32Array());
    for (const d of draws) {
      gl.bindVertexArray(d.vao);
      gl.uniformMatrix4fv(uniform("world"), false, d.world.toFloat32Array());
      gl.uniform4fv(uniform("base"), d.color);
      gl.bindTexture(gl.TEXTURE_2D, d.tex);
      gl.drawElements(
        gl.TRIANGLES,
        d.indices.count,
        d.indices.componentType,
        d.indices.offset,
      );
    }
    if (gl.getError() !== gl.NO_ERROR)
      throw Error("This graphics device cannot render the model.");
  };
}
