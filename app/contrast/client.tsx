"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

function parseHex(s: string): [number, number, number] | null {
  let h = s.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
/** WCAG 2 の相対輝度 */
const lum = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const toHex = (rgb: number[]) => "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("");

function Color({ label, value, set }: { label: string; value: string; set: (s: string) => void }) {
  const rgb = parseHex(value);
  return (
    <label className="block text-sm">
      <span className="text-gray-600">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input type="color" value={rgb ? toHex(rgb) : "#000000"} onChange={(e) => set(e.target.value)} className="h-10 w-14" />
        <input className={`${input} font-mono`} value={value} onChange={(e) => set(e.target.value)} />
      </div>
    </label>
  );
}

export default function Client() {
  const [fg, setFg] = useState("#0f766e");
  const [bg, setBg] = useState("#ffffff");
  const a = parseHex(fg), b = parseHex(bg);
  const ratio = a && b ? (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05) : null;
  const checks: [string, number][] = [["AA 本文", 4.5], ["AA 大きな文字(18pt以上・太字14pt以上)", 3], ["AAA 本文", 7], ["AAA 大きな文字", 4.5], ["アイコン・枠線など", 3]];
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Color label="文字の色" value={fg} set={setFg} />
        <Color label="背景の色" value={bg} set={setBg} />
      </div>
      <button className={btnSub} onClick={() => { setFg(bg); setBg(fg); }}>入れ替える</button>
      {a && b && ratio ? (
        <>
          <div className="rounded-md border border-gray-200 p-5" style={{ color: toHex(a), background: toHex(b) }}>
            <p className="text-2xl font-bold">大きな見出しの見え方</p>
            <p className="mt-1 text-sm">本文の小さな文字は、このように見えます。読みやすさを確かめてください。</p>
          </div>
          <p className="text-lg">コントラスト比 <b className="font-mono text-2xl">{(Math.floor(ratio * 100) / 100).toFixed(2)} : 1</b></p>
          <ul className="space-y-1 text-sm">
            {checks.map(([k, need]) => (
              <li key={k} className="flex items-center gap-2">
                <span className={`w-14 shrink-0 rounded px-2 py-0.5 text-center text-xs font-bold ${ratio >= need ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>{ratio >= need ? "合格" : "不足"}</span>
                {k}({need}:1 以上)
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-500">基準はWebのアクセシビリティの指針 WCAG 2.2 によるものです。</p>
        </>
      ) : <p className="text-sm text-red-600">HEX 形式(例: #0f766e)で入力してください。</p>}
    </div>
  );
}
