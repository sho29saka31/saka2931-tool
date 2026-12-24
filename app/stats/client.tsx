"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const round = (n: number) => String(Math.round(n * 10000) / 10000);

export default function Client() {
  const [text, setText] = useState("72, 65, 88, 91, 54, 77, 80, 69");
  const [mine, setMine] = useState("80");
  const tokens = text.split(/[\s,、，\t]+/).filter(Boolean);
  const nums = tokens.map(Number).filter((n) => Number.isFinite(n));
  const skipped = tokens.length - nums.length;
  const n = nums.length;

  let rows: [string, string][] = [];
  let mean = 0, sd = 0;
  if (n > 0) {
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    mean = sum / n;
    const sq = nums.reduce((a, b) => a + (b - mean) ** 2, 0);
    sd = Math.sqrt(sq / n);
    const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const freq = new Map<number, number>();
    nums.forEach((x) => freq.set(x, (freq.get(x) ?? 0) + 1));
    const top = Math.max(...freq.values());
    const modes = top > 1 ? [...freq].filter(([, c]) => c === top).map(([v]) => v) : [];
    rows = [
      ["個数", String(n)], ["合計", round(sum)], ["平均", round(mean)], ["中央値", round(median)],
      ["最頻値", modes.length ? modes.slice(0, 10).join(", ") + `(${top}回)` : "なし"],
      ["最小値", round(sorted[0])], ["最大値", round(sorted[n - 1])], ["範囲(最大−最小)", round(sorted[n - 1] - sorted[0])],
      ["分散", round(sq / n)], ["標準偏差", round(sd)],
      ["不偏分散(標本)", n > 1 ? round(sq / (n - 1)) : "-"], ["標準偏差(標本)", n > 1 ? round(Math.sqrt(sq / (n - 1))) : "-"],
    ];
  }
  const m = Number(mine);
  const dev = n > 1 && sd > 0 && mine.trim() && Number.isFinite(m) ? 50 + (10 * (m - mean)) / sd : null;

  return (
    <div className="space-y-4">
      <textarea className={`${input} h-32 font-mono`} value={text} onChange={(e) => setText(e.target.value)} placeholder="数値をカンマ・空白・改行で区切って入力(表計算ソフトから貼り付けもできます)" />
      {skipped > 0 && <p className="text-sm text-amber-700">数値でないものが {skipped} 個あり、除いて計算しました</p>}
      {rows.length > 0 && (
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {rows.map(([k, v]) => <div key={k} className="rounded-md bg-gray-100 p-2"><dt className="text-xs text-gray-500">{k}</dt><dd className="break-all font-mono font-bold">{v}</dd></div>)}
        </dl>
      )}
      <section className="space-y-2 border-t border-gray-200 pt-4">
        <h2 className="font-semibold">偏差値</h2>
        <label className="flex items-center gap-2 text-sm">この点数の偏差値は<input className={`${input} w-28`} inputMode="decimal" value={mine} onChange={(e) => setMine(e.target.value)} /></label>
        {dev !== null && <p className="text-lg">偏差値 <b>{dev.toFixed(1)}</b></p>}
        <p className="text-xs text-gray-500">上に入力した全員の点数(母集団の標準偏差)を基に計算します。</p>
      </section>
    </div>
  );
}
