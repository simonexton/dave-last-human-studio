import { useEffect, useRef } from "react";
// Only cache a small still after a user opens the existing interactive viewer.
const stills = new Map<string, HTMLCanvasElement>();
export function rememberModel(key: string, source: HTMLCanvasElement) {
  const thumb = document.createElement("canvas");
  // The preview centres the mesh on the short axis. Trim unused margins.
  const side = Math.min(source.width, source.height);
  const w = Math.min(source.width, side * 1.3),
    h = Math.min(source.height, side * 1.3);
  const scale = 360 / Math.max(w, h);
  thumb.width = Math.round(w * scale);
  thumb.height = Math.round(h * scale);
  const ctx = thumb.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(
    source,
    (source.width - w) / 2,
    (source.height - h) / 2,
    w,
    h,
    0,
    0,
    thumb.width,
    thumb.height,
  );
  if (stills.size >= 32) stills.delete(stills.keys().next().value!);
  stills.set(key, thumb);
}
export function ModelThumb({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    thumb = stills.get(id);
  useEffect(() => {
    if (thumb) ref.current?.getContext("2d")?.drawImage(thumb, 0, 0);
  }, [thumb]);
  return thumb ? (
    <canvas
      ref={ref}
      width={thumb.width}
      height={thumb.height}
      aria-label="Model preview"
      style={{ width: "100%", borderRadius: 10 }}
    />
  ) : (
    children
  );
}
