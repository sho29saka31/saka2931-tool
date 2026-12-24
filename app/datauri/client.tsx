"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

// Data URL は元のファイルより3割ほど大きくなるので、埋め込みに向く小さいファイルに限る
const MAX = 5 * 1024 * 1024;
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;

export default function Client() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const onFile = (f: File | undefined) => {
    setData(""); setError(""); setCopied(""); setFile(f ?? null);
    if (!f) return;
    if (f.size > MAX) return setError("ファイルが大きすぎます(5MBまで)");
    const r = new FileReader();
    r.onload = () => setData(String(r.result));
    r.onerror = () => setError("ファイルを読み込めませんでした");
    r.readAsDataURL(f);
  };
  const isImage = file?.type.startsWith("image/");
  const outputs: [string, string][] = data ? [
    ["Data URL", data],
    ["Base64 だけ", data.slice(data.indexOf(",") + 1)],
    ...(isImage ? [["HTML の img タグ", `<img src="${data}" alt="">`], ["CSS の背景", `background-image: url("${data}");`]] as [string, string][] : []),
  ] : [];
  const copy = async (k: string, v: string) => { await navigator.clipboard.writeText(v); setCopied(k); };

  return (
    <div className="space-y-4">
      <input type="file" onChange={(e) => onFile(e.target.files?.[0])} className="block text-sm" />
      <p className="text-xs text-gray-500">ファイルはアップロードされず、このブラウザの中で変換します(5MBまで)。アイコンなど小さな画像をHTMLやCSSに直接埋め込むときに使えます。</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {file && data && (
        <>
          <p className="text-sm text-gray-600">{file.name}({file.type || "種類不明"})元 {kb(file.size)} → 変換後 {kb(data.length)}</p>
          {isImage && <img src={data} alt="" className="max-h-40 rounded-md border border-gray-200" />}
          {outputs.map(([k, v]) => (
            <div key={k} className="space-y-1">
              <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{k}</h2><button className={btnSub} onClick={() => copy(k, v)}>{copied === k ? "コピーしました" : "コピー"}</button></div>
              <textarea readOnly className={`${input} h-20 bg-gray-50 font-mono text-xs`} value={v.length > 20000 ? v.slice(0, 20000) + "…(表示を省略。コピーすると全部入ります)" : v} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}
