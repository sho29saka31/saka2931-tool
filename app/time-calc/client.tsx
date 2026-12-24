"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

/** "1:30" "90" "1h30m" "-0:15" などを分にする */
function toMin(s: string): number | null {
  const t = s.trim().replace(/[：]/g, ":");
  if (!t) return null;
  const neg = t.startsWith("-");
  const b = neg ? t.slice(1) : t.replace(/^\+/, "");
  let m: RegExpMatchArray | null;
  let v: number | null = null;
  if ((m = b.match(/^(\d+):(\d{1,2})$/))) v = +m[1] * 60 + +m[2];
  else if ((m = b.match(/^(?:(\d+(?:\.\d+)?)\s*(?:h|時間))?\s*(?:(\d+)\s*(?:m|分))?$/i)) && (m[1] || m[2])) v = Math.round(Number(m[1] ?? 0) * 60) + Number(m[2] ?? 0);
  else if (/^\d+$/.test(b)) v = +b;
  return v === null ? null : neg ? -v : v;
}
const fmt = (min: number) => `${min < 0 ? "-" : ""}${Math.floor(Math.abs(min) / 60)}:${String(Math.abs(min) % 60).padStart(2, "0")}`;

export default function Client() {
  const [list, setList] = useState("1:30\n0:45\n2:15\n-0:20");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("18:00");
  const [rest, setRest] = useState("60");
  const [wage, setWage] = useState("1200");

  const lines = list.split("\n").filter((l) => l.trim());
  const vals = lines.map(toMin);
  const bad = vals.filter((v) => v === null).length;
  const sum = vals.reduce<number>((a, v) => a + (v ?? 0), 0);

  const s = toMin(start), e = toMin(end), r = Number(rest) || 0;
  // 終わりが始まりより前なら、日付をまたいだ勤務とみなす
  const worked = s !== null && e !== null ? (e - s + 1440) % 1440 - r : null;
  const w = Number(wage);

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h2 className="font-semibold">時間の足し算・引き算</h2>
        <textarea className={`${input} h-32 font-mono`} value={list} onChange={(e) => setList(e.target.value)} placeholder={"1行に1つ(例: 1:30、90、1時間30分、-0:15)"} />
        <p className="text-lg">合計 <b className="font-mono">{fmt(sum)}</b><span className="ml-3 text-sm text-gray-600">= {sum.toLocaleString()} 分 = {(sum / 60).toFixed(2)} 時間</span></p>
        {bad > 0 && <p className="text-sm text-red-600">読めなかった行が {bad} 行あります(合計に入れていません)</p>}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">勤務時間とお給料</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="time" className={`${input} w-auto`} value={start} onChange={(e) => setStart(e.target.value)} />
          <span>〜</span>
          <input type="time" className={`${input} w-auto`} value={end} onChange={(e) => setEnd(e.target.value)} />
          <label className="flex items-center gap-1">休憩<input className={`${input} w-20`} inputMode="numeric" value={rest} onChange={(e) => setRest(e.target.value)} />分</label>
          <label className="flex items-center gap-1">時給<input className={`${input} w-24`} inputMode="numeric" value={wage} onChange={(e) => setWage(e.target.value)} />円</label>
        </div>
        {worked !== null && (worked < 0 ? <p className="text-sm text-red-600">休憩が勤務時間より長くなっています</p> : (
          <p className="text-lg">働いた時間 <b className="font-mono">{fmt(worked)}</b>{w > 0 && <span className="ml-3">お給料 <b>{Math.floor((worked / 60) * w).toLocaleString("ja-JP")} 円</b></span>}</p>
        ))}
        <p className="text-xs text-gray-500">深夜や残業の割増、交通費は含みません。</p>
      </section>
    </div>
  );
}
