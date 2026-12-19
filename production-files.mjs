import { parseConfig } from "./ui/tripo.mjs";
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { imagePath } from "./ui/catalog.mjs";
export const MiB = 1024 * 1024;
export const accepted =
  /\.(png|jpe?g|webp|glb|gltf|fbx|obj|blend|mtl|bin|md|markdown|txt|pdf)$/i;
export function limit(p) {
  if (/(^|\/)TRIPO\.json$/.test(p)) return 32768;
  if (imagePath.test(p)) return 24 * MiB;
  if (/\.(md|markdown|txt)$/i.test(p)) return 2 * MiB;
  if (/\.(gltf|mtl)$/i.test(p)) return 64 * MiB;
  return 1024 * MiB;
}
export class InputError extends Error {}
export function requireInput(ok, reason) {
  if (!ok) throw new InputError(reason);
}
async function blendHeader(head) {
  const magic = head.readUInt32LE(0);
  if (magic !== 0xfd2fb528 && head.readUInt16LE(0) !== 0x8b1f)
    return head.toString("latin1", 0, 32);
  if (magic === 0xfd2fb528)
    requireInput(
      zlib.createZstdDecompress,
      "Open Studio with the supplied Node runtime to import Zstandard Blender files.",
    );
  const stream =
    magic === 0xfd2fb528
      ? zlib.createZstdDecompress({
          params: { [zlib.constants.ZSTD_d_windowLogMax]: 25 },
        })
      : zlib.createGunzip();
  // Only inspect the beginning. Never unpack the project or execute embedded scripts.
  stream.end(head);
  let header = Buffer.alloc(0);
  for await (const bytes of stream) {
    header = Buffer.concat([header, bytes.subarray(0, 32)]);
    if (header.length >= 24) break;
  }
  return header.toString("latin1");
}
export async function validateFile(file, name, size, inspect) {
  const ext = path.extname(name).slice(1).toLowerCase();
  const bad =
    "Check the contents and format of " + path.posix.basename(name) + ".";
  const check = (v) => requireInput(v, bad);
  const read = (length, start = 0) => {
    const buf = Buffer.alloc(length),
      fd = fs.openSync(file, "r");
    try {
      check(fs.readSync(fd, buf, 0, length, start) === length);
      return buf;
    } finally {
      fs.closeSync(fd);
    }
  };
  const head = read(Math.min(size, 65536)),
    prefix = head.toString("latin1");
  check(!/^(MZ|PK\x03\x04|\x7fELF|#!|Rar!|7z\xbc\xaf)/.test(prefix));
  if (name === "TRIPO.json") {
    try {
      parseConfig(head);
    } catch (e) {
      throw new InputError(
        e instanceof SyntaxError ? "Invalid JSON in TRIPO.json." : e.message,
      );
    }
    return [];
  }
  if (imagePath.test(name)) {
    const img = sharp(file, { limitInputPixels: 48000000, failOn: "warning" });
    const m = await img.metadata();
    check(
      m.format === ext.replace("jpg", "jpeg") &&
        m.width <= 12000 &&
        m.height <= 12000 &&
        !(m.pages > 1),
    );
    await img.resize(400, 300, { fit: "inside" }).webp().toBuffer();
    return [];
  }
  const refs = [];
  if (ext === "glb" || ext === "gltf") {
    let data, binLength;
    if (ext === "glb") {
      check(
        size >= 24 &&
          prefix.startsWith("glTF") &&
          head.readUInt32LE(4) === 2 &&
          head.readUInt32LE(8) === size &&
          head.readUInt32LE(16) === 0x4e4f534a,
      );
      const len = head.readUInt32LE(12);
      check(len <= 16 * MiB && len % 4 === 0 && len + 20 <= size);
      data = read(len, 20);
      if (len + 20 < size) {
        const bin = read(8, 20 + len);
        binLength = bin.readUInt32LE(0);
        check(
          bin.readUInt32LE(4) === 0x004e4942 &&
            len + 28 + bin.readUInt32LE(0) === size,
        );
      }
    } else data = read(size);
    let doc;
    try {
      doc = JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(data));
    } catch {
      check(false);
    }
    check(
      doc?.asset?.version === "2.0" &&
        Array.isArray(doc.meshes) &&
        doc.meshes.length,
    );
    if (binLength !== undefined) {
      const declared = doc.buffers?.[0]?.byteLength;
      check(
        Number.isSafeInteger(declared) &&
          declared > 0 &&
          declared <= binLength &&
          declared + 3 >= binLength &&
          !doc.buffers[0].uri,
      );
    }
    if (inspect) return inspect(doc, binLength, data.length + 28, read);
    for (const obj of [...(doc.buffers || []), ...(doc.images || [])])
      if (
        obj.uri &&
        !/^data:(image\/(png|jpeg|webp)|application\/(octet-stream|gltf-buffer));base64,/i.test(
          obj.uri,
        )
      )
        refs.push(decodeURIComponent(obj.uri));
  } else if (ext === "fbx")
    check(
      (prefix.startsWith("Kaydara FBX Binary  \0\x1a\0") && size > 64) ||
        (/^;\s*FBX /i.test(prefix) && prefix.includes("FBXHeaderExtension")),
    );
  else if (ext === "blend")
    check(
      size > 32 &&
        /^BLENDER(?:[-_][vV]\d{3}|17-01[vV]\d{4})/.test(
          await blendHeader(head),
        ),
    );
  else if (ext === "pdf")
    check(
      /^%PDF-\d\.\d/.test(prefix) &&
        read(Math.min(size, 2048), Math.max(0, size - 2048)).includes("%%EOF"),
    );
  else if (ext === "obj" || ext === "mtl") {
    let vertex = false,
      face = false,
      material = false,
      rest = "";
    const decoder = new TextDecoder("utf8", { fatal: true });
    const line = (s) => {
      check(!s.includes("\0") && !/^\s*(call|csh)\s/i.test(s));
      if (/^\s*v\s+[-+.\d]/.test(s)) vertex = true;
      if (/^\s*f\s+[-\d]/.test(s)) face = true;
      if (/^\s*newmtl\s+\S/.test(s)) material = true;
      const match = s.match(/^\s*(?:mtllib|map_\w+|bump|disp|decal)\s+(.+)/i);
      if (match) {
        check(refs.length < 2000);
        refs.push(match[1].trim());
      }
    };
    for await (const chunk of fs.createReadStream(file)) {
      const lines = (rest + decoder.decode(chunk, { stream: true })).split(
        /\r?\n/,
      );
      rest = lines.pop();
      check(rest.length < MiB);
      for (const s of lines) line(s);
    }
    line(rest + decoder.decode());
    check(ext === "obj" ? vertex && face : material);
  } else if (ext !== "bin") {
    const text = new TextDecoder("utf8", { fatal: true }).decode(read(size));
    check(text.trim() && !text.includes("\0"));
  }
  return refs;
}
