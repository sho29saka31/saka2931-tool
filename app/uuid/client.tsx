"use client";
import { useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

/** RFC 9562 の v4 UUID。randomUUID が無い古いブラウザでは getRandomValues から組み立てる */
function uuid4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export default function Client() {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphen, setHyphen] = useState(true);
  const [list, setList] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const n = Math.min(100, Math.max(1, Math.trunc(count) || 1));
  const shown = list.map((u) => { const s = hyphen ? u : u.replace(/-/g, ""); return upper ? s.toUpperCase() : s; });
  const make = () => { setList(Array.from({ length: n }, uuid4)); setCopied(false); };
  const copy = async () => { await navigator.clipboard.writeText(shown.join("\n")); setCopied(true); };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">個数
          <input type="number" min={1} max={100} className={`${input} w-24`} value={count} onChange={(e) => setCount(+e.target.value)} />
        </label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={upper} onChange={(e) => { setUpper(e.target.checked); setCopied(false); }} />大文字</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={hyphen} onChange={(e) => { setHyphen(e.target.checked); setCopied(false); }} />ハイフンあり</label>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={make}>{n}個生成</button>
        <button className={btnSub} onClick={copy} disabled={list.length === 0}>{copied ? "コピーしました" : "すべてコピー"}</button>
      </div>
      <textarea readOnly className={`${input} h-56 bg-gray-50 font-mono`} value={shown.join("\n")} placeholder="「生成」を押してください" />
      <p className="text-xs text-gray-500">ブラウザの暗号用の乱数で作ります。作ったUUIDはどこにも送られません。</p>
    </div>
  );
}
