"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

type Pair = { from: string; to: string };

export default function Client() {
  const [text, setText] = useState("");
  const [pairs, setPairs] = useState<Pair[]>([{ from: "", to: "" }, { from: "", to: "" }]);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [copied, setCopied] = useState(false);

  // 上の行から順番に置き換える(正規表現は使わず、書いた文字をそのまま探す)
  let out = text;
  const counts = pairs.map((p) => {
    if (!p.from) return 0;
    const re = new RegExp(p.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ignoreCase ? "gi" : "g");
    const n = (out.match(re) || []).length;
    out = out.replace(re, () => p.to);
    return n;
  });
  const total = counts.reduce((a, b) => a + b, 0);
  const set = (i: number, k: keyof Pair, v: string) => { setPairs(pairs.map((p, j) => (j === i ? { ...p, [k]: v } : p))); setCopied(false); };
  const copy = async () => { await navigator.clipboard.writeText(out); setCopied(true); };

  return (
    <div className="space-y-4">
      <textarea className={`${input} h-40`} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} placeholder="置き換えたいテキスト" />
      <div className="space-y-2">
        {pairs.map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <input className={input} value={p.from} onChange={(e) => set(i, "from", e.target.value)} placeholder="探す文字" />
            <span className="text-gray-400">→</span>
            <input className={input} value={p.to} onChange={(e) => set(i, "to", e.target.value)} placeholder="置き換える文字(空なら削除)" />
            <span className="w-12 shrink-0 text-right font-mono text-xs text-gray-500">{counts[i]}件</span>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button className={btnSub} onClick={() => setPairs([...pairs, { from: "", to: "" }])} disabled={pairs.length >= 20}>行を足す</button>
          {pairs.length > 1 && <button className={btnSub} onClick={() => setPairs(pairs.slice(0, -1))}>最後の行を消す</button>}
          <label className="flex items-center gap-1"><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />英字の大文字と小文字を区別しない</label>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>合計 <b className="text-gray-900">{total}</b> か所を置き換え(上の行から順に適用)</span>
        <button className={btnSub} onClick={copy} disabled={!out}>{copied ? "コピーしました" : "結果をコピー"}</button>
      </div>
      <textarea readOnly className={`${input} h-40 bg-gray-50`} value={out} placeholder="結果" />
    </div>
  );
}
