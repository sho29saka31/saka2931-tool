"use client";
import { useEffect, useState } from "react";
import { input } from "../components/ToolShell";

const FORMATS = [
  { type: "image/jpeg", label: "JPEG", ext: "jpg" },
  { type: "image/png", label: "PNG", ext: "png" },
  { type: "image/webp", label: "WebP", ext: "webp" },
] as const;
type Format = (typeof FORMATS)[number]["type"];
const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`);
// 端末のメモリを使い切らないように、扱う画像の大きさに上限を設ける
const MAX_SIDE = 12000;

export default function Client() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [maxSide, setMaxSide] = useState(1600);
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(80);
  const [out, setOut] = useState<{ url: string; size: number; w: number; h: number } | null>(null);
  const [error, setError] = useState("");

  const onFile = (f: File | undefined) => {
    setError(""); setImg(null); setOut(null); setFile(f ?? null);
    if (!f) return;
    const url = URL.createObjectURL(f);
    const el = new Image();
    el.onload = () => {
      if (el.naturalWidth > MAX_SIDE || el.naturalHeight > MAX_SIDE) setError(`画像が大きすぎます(縦横 ${MAX_SIDE.toLocaleString()}px まで)`);
      else setImg(el);
    };
    el.onerror = () => setError("画像として読み込めませんでした(HEIC などブラウザが表示できない形式は使えません)");
    el.src = url;
  };

  useEffect(() => {
    if (!img) return;
    const scale = Math.min(1, maxSide > 0 ? maxSide / Math.max(img.naturalWidth, img.naturalHeight) : 1);
    const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;
    // JPEG は透明を持てないので、透明な部分は白で塗る
    if (format === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    let url = "", alive = true;
    c.toBlob((b) => {
      if (!alive) return;
      if (!b) return setError("変換できませんでした");
      url = URL.createObjectURL(b);
      setOut({ url, size: b.size, w, h });
    }, format, quality / 100);
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [img, maxSide, format, quality]);

  const ext = FORMATS.find((f) => f.type === format)!.ext;
  const name = file ? `${file.name.replace(/\.[^.]+$/, "")}-${out?.w ?? ""}.${ext}` : "";
  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} className="block text-sm" />
      <p className="text-xs text-gray-500">画像はアップロードされず、このブラウザの中で変換します。変換すると撮影場所などの情報(Exif)は消えます。</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">長い辺を
          <input type="number" min={16} max={MAX_SIDE} className={`${input} w-24`} value={maxSide} onChange={(e) => setMaxSide(+e.target.value)} />px 以下に
        </label>
        <div className="flex gap-3">
          {FORMATS.map((f) => <label key={f.type} className="flex items-center gap-1"><input type="radio" checked={format === f.type} onChange={() => setFormat(f.type)} />{f.label}</label>)}
        </div>
      </div>
      {format !== "image/png" && (
        <label className="block text-sm">画質: <b>{quality}</b>
          <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(+e.target.value)} className="mt-1 w-full" />
        </label>
      )}
      {img && file && out && (
        <div className="space-y-3">
          <p className="text-sm">
            {img.naturalWidth}×{img.naturalHeight}px・{size(file.size)} → <b>{out.w}×{out.h}px・{size(out.size)}</b>
            {out.size < file.size && <span className="ml-2 text-green-700">{Math.round((1 - out.size / file.size) * 100)}% 小さくなりました</span>}
            {out.size >= file.size && <span className="ml-2 text-amber-700">元より大きくなりました(画質を下げるか、形式を変えてみてください)</span>}
          </p>
          <img src={out.url} alt="変換後の画像" className="max-h-80 rounded-md border border-gray-200" />
          <a href={out.url} download={name} className="inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90">保存する</a>
        </div>
      )}
    </div>
  );
}
