import { fixture, serve } from "./fixture.mjs";
import fs from "node:fs";
import path from "node:path";
export async function setup() {
  const temp = fixture(),
    root = path.join(temp, "Studio"),
    art = path.join(temp, "Art");
  fs.mkdirSync(root);
  for (const d of ["records", "archive"])
    fs.renameSync(path.join(temp, d), path.join(root, d));
  fs.mkdirSync(path.join(art, "Environment", "Boundaries"), {
    recursive: true,
  });
  const server = await serve(root);
  const post = (route, body) =>
    fetch(server.origin + "/api/" + route, {
      method: "POST",
      headers: {
        Origin: server.origin,
        "Content-Type": Buffer.isBuffer(body)
          ? "application/octet-stream"
          : "application/json",
        "X-Studio": "local",
      },
      body: Buffer.isBuffer(body) ? body : JSON.stringify(body),
    });
  const get = (route) => fetch(server.origin + "/api/" + route);
  return {
    root,
    art,
    temp,
    post,
    get,
    origin: server.origin,
    async close() {
      await server.stop();
      fs.rmSync(temp, { recursive: true });
    },
  };
}
export function triangle(size = 80) {
  const bin = Buffer.alloc(size);
  new Float32Array(bin.buffer, bin.byteOffset, 18).set([
    -1, -1, 0, 1, -1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1,
  ]);
  new Uint16Array(bin.buffer, bin.byteOffset + 72, 3).set([0, 1, 2]);
  const doc = JSON.stringify({
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [
      { primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2 }] },
    ],
    buffers: [{ byteLength: size }],
    bufferViews: [
      { buffer: 0, byteLength: 36 },
      { buffer: 0, byteOffset: 36, byteLength: 36 },
      { buffer: 0, byteOffset: 72, byteLength: 6 },
    ],
    accessors: [
      {
        bufferView: 0,
        count: 3,
        componentType: 5126,
        type: "VEC3",
        min: [-1, -1, 0],
        max: [1, 1, 0],
      },
      { bufferView: 1, count: 3, componentType: 5126, type: "VEC3" },
      { bufferView: 2, count: 3, componentType: 5123, type: "SCALAR" },
    ],
  });
  const json = Buffer.from(doc.padEnd(Math.ceil(doc.length / 4) * 4));
  const words = (...n) => Buffer.from(new Uint32Array(n).buffer);
  return Buffer.concat([
    words(
      0x46546c67,
      2,
      28 + json.length + bin.length,
      json.length,
      0x4e4f534a,
    ),
    json,
    words(bin.length, 0x004e4942),
    bin,
  ]);
}
