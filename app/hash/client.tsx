"use client";
import { useEffect, useState } from "react";
import { input } from "../components/ToolShell";

const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algo = (typeof ALGOS)[number];
type Result = Record<Algo, string>;
// ファイルは丸ごとメモリに読み込むので、大きすぎるものは断る
const MAX_FILE = 200 * 1024 * 1024;

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
async function digestAll(data: BufferSource): Promise<Result> {
  const out = await Promise.all(ALGOS.map((a) => crypto.subtle.digest(a, data)));
  return Object.fromEntries(ALGOS.map((a, i) => [a, hex(out[i])])) as Result;
}

function Table({ result, upper, compare }: { result: Result | null; upper: boolean; compare: string }) {
  const c = compare.trim().toLowerCase();
  return (
    <dl className="space-y-2">
      {ALGOS.map((a) => {
        const v = result?.[a] ?? "";
        const same = c !== "" && v === c;
        return (
          <div key={a} className={`rounded-md p-3 ${same ? "bg-green-100" : "bg-gray-100"}`}>
            <dt className="text-xs text-gray-500">{a}{same && <span className="ml-2 font-bold text-green-700">一致</span>}</dt>
            <dd className="mt-0.5 break-all font-mono text-sm">{(upper ? v.toUpperCase() : v) || "-"}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function Client() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [upper, setUpper] = useState(false);
  const [compare, setCompare] = useState("");

  useEffect(() => {
    if (mode !== "text") return;
    let alive = true;
    digestAll(new TextEncoder().encode(text))
      .then((r) => { if (alive) { setResult(r); setError(""); } })
      .catch(() => { if (alive) setError("このブラウザではハッシュを計算できませんでした"); });
    return () => { alive = false; };
  }, [text, mode]);

  const onFile = async (f: File | undefined) => {
    setResult(null); setError(""); setFileName(f?.name ?? "");
    if (!f) return;
    if (f.size > MAX_FILE) { setError("ファイルが大きすぎます(200MBまで)"); return; }
    setBusy(true);
    try { setResult(await digestAll(await f.arrayBuffer())); } catch { setError("ファイルを読み込めませんでした"); }
    setBusy(false);
  };
  const switchTo = (m: "text" | "file") => { setMode(m); setResult(null); setError(""); setFileName(""); };

  return (
    <div className="space-y-4">
      <div className="flex gap-5">
        {(["text", "file"] as const).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => switchTo(m)}
            className={`border-b-2 px-1 pb-1 text-sm ${mode === m ? "border-accent font-bold text-accent" : "border-transparent text-gray-500 hover:text-gray-900"}`}>
            {m === "text" ? "文字列" : "ファイル"}
          </button>
        ))}
      </div>
      {mode === "text" ? (
        <textarea className={`${input} h-32`} value={text} onChange={(e) => setText(e.target.value)} placeholder="ハッシュ値を求めたい文字列(UTF-8として計算します)" spellCheck={false} />
      ) : (
        <div className="space-y-1 text-sm">
          <input type="file" onChange={(e) => onFile(e.target.files?.[0])} className="block text-sm" />
          <p className="text-xs text-gray-500">ファイルはアップロードされず、このブラウザの中で計算します(200MBまで)。</p>
          {busy && <p className="text-gray-600">{fileName} を計算しています…</p>}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-1"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />大文字で表示</label>
      </div>
      <Table result={result} upper={upper} compare={compare} />
      <label className="block text-sm">
        <span className="text-gray-600">照合(配布元のハッシュ値を貼ると、一致したものが緑になります)</span>
        <input className={`${input} mt-1 font-mono`} value={compare} onChange={(e) => setCompare(e.target.value)} spellCheck={false} />
      </label>
    </div>
  );
}
