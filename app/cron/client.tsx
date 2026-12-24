"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const FIELDS = [
  { name: "分", min: 0, max: 59 },
  { name: "時", min: 0, max: 23 },
  { name: "日", min: 1, max: 31 },
  { name: "月", min: 1, max: 12 },
  { name: "曜日", min: 0, max: 7 },
];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const WEEK = "日月火水木金土";
const ALIASES: Record<string, string> = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
const EXAMPLES = ["*/15 * * * *", "0 9 * * 1-5", "30 3 1 * *", "0 0 * * 0", "0 12 1,15 * *"];

/** 1つの欄を、当てはまる値の集合に直す */
function field(src: string, i: number): Set<number> {
  const f = FIELDS[i];
  let s = src.toUpperCase();
  if (i === 3) MONTHS.forEach((m, k) => (s = s.split(m).join(String(k + 1))));
  if (i === 4) DAYS.forEach((d, k) => (s = s.split(d).join(String(k))));
  const out = new Set<number>();
  for (const part of s.split(",")) {
    const [range, stepS] = part.split("/");
    const step = stepS === undefined ? 1 : Number(stepS);
    if (!Number.isInteger(step) || step < 1) throw new Error(`${f.name}の間隔が正しくありません`);
    let lo: number, hi: number;
    if (range === "*") { lo = f.min; hi = f.max; }
    else if (range.includes("-")) { [lo, hi] = range.split("-").map(Number); }
    else { lo = Number(range); hi = stepS === undefined ? lo : f.max; }
    if (![lo, hi].every((x) => Number.isInteger(x) && x >= f.min && x <= f.max) || lo > hi) throw new Error(`${f.name}は ${f.min}〜${f.max} で指定してください`);
    for (let v = lo; v <= hi; v += step) out.add(i === 4 && v === 7 ? 0 : v);
  }
  return out;
}

function nextRuns(expr: string, count: number) {
  const parts = (ALIASES[expr.trim().toLowerCase()] ?? expr).trim().split(/\s+/);
  if (parts.length !== 5) throw new Error("「分 時 日 月 曜日」の5つの欄を空白で区切って入力してください");
  const [mi, ho, da, mo, wd] = parts.map(field);
  // 日と曜日の両方が指定されたときは、どちらかに当てはまれば実行(一般的な cron と同じ)
  const dayAny = parts[2] === "*", wdAny = parts[4] === "*";
  const t = new Date(); t.setSeconds(0, 0); t.setMinutes(t.getMinutes() + 1);
  const runs: Date[] = [];
  // 2月29日のような指定も見つけられるよう、4年先まで探す
  const end = t.getTime() + 1462 * 86400000;
  // 合わない月・日・時は丸ごと飛ばして、1分ずつ数える回数を減らす
  while (t.getTime() < end && runs.length < count) {
    if (!mo.has(t.getMonth() + 1)) { t.setMonth(t.getMonth() + 1, 1); t.setHours(0, 0); continue; }
    const dOk = da.has(t.getDate()), wOk = wd.has(t.getDay());
    const day = dayAny && wdAny ? true : dayAny ? wOk : wdAny ? dOk : dOk || wOk;
    if (!day) { t.setDate(t.getDate() + 1); t.setHours(0, 0); continue; }
    if (!ho.has(t.getHours())) { t.setHours(t.getHours() + 1, 0); continue; }
    if (mi.has(t.getMinutes())) runs.push(new Date(t));
    t.setMinutes(t.getMinutes() + 1);
  }
  return runs;
}

export default function Client() {
  const [expr, setExpr] = useState("0 9 * * 1-5");
  let runs: Date[] = [], error = "";
  try { runs = nextRuns(expr, 8); } catch (e) { error = e instanceof Error ? e.message : "読めませんでした"; }
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="space-y-4">
      <input className={`${input} font-mono text-lg`} value={expr} onChange={(e) => setExpr(e.target.value)} spellCheck={false} />
      <div className="grid grid-cols-5 gap-1 text-center text-xs text-gray-500">{FIELDS.map((f) => <span key={f.name}>{f.name}<br />{f.min}-{f.max}</span>)}</div>
      <div className="flex flex-wrap gap-2 text-sm">
        <span className="text-gray-500">例:</span>
        {EXAMPLES.map((e) => <button key={e} onClick={() => setExpr(e)} className="font-mono text-accent hover:underline">{e}</button>)}
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : (
        <div>
          <h2 className="text-sm font-semibold">次に実行される日時(この端末の時間帯)</h2>
          {runs.length ? (
            <ol className="mt-1 space-y-0.5 font-mono text-sm">
              {runs.map((d, i) => <li key={i}>{d.getFullYear()}-{pad(d.getMonth() + 1)}-{pad(d.getDate())}({WEEK[d.getDay()]}) {pad(d.getHours())}:{pad(d.getMinutes())}</li>)}
            </ol>
          ) : <p className="mt-1 text-sm text-gray-500">4年以内に実行される日時がありません(31日がない月だけを指定しているなど)</p>}
        </div>
      )}
      <p className="text-xs text-gray-500">標準的な5欄の cron 式(Linux の crontab など)に対応しています。秒の欄や L・W・# などの拡張には対応していません。サーバーの時間帯がUTCの場合は、日本時間より9時間遅れて動きます。</p>
    </div>
  );
}
