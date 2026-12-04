"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const DAY = 86400000;
const toUtc = (s: string) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
// 加減できる日数の上限(およそ2700年)。これを超えると Date が範囲外になり、toISOString() が例外を投げる
const MAX_DAYS = 1_000_000;
const fmt = (t: number) => {
  const d = new Date(t);
  return Number.isFinite(t) && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : null;
};

export default function Client() {
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const [a, setA] = useState(today);
  const [b, setB] = useState(today);
  const [base, setBase] = useState(today);
  const [n, setN] = useState(30);
  const diff = a && b ? Math.round((toUtc(b) - toUtc(a)) / DAY) : null;
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h2 className="font-semibold">日付の差</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" className={`${input} w-auto`} value={a} onChange={(e) => setA(e.target.value)} />
          <span>→</span>
          <input type="date" className={`${input} w-auto`} value={b} onChange={(e) => setB(e.target.value)} />
        </div>
        {diff !== null && <p className="text-lg">差は <b>{Math.abs(diff)}</b> 日{diff < 0 && "(逆順)"}</p>}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">日数の加減算</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" className={`${input} w-auto`} value={base} onChange={(e) => setBase(e.target.value)} />
          <input type="number" min={-MAX_DAYS} max={MAX_DAYS} className={`${input} w-28`} value={n} onChange={(e) => setN(+e.target.value)} />
          <span>日後(マイナスで前)</span>
        </div>
        {base && (() => {
          const r = Number.isFinite(n) && Math.abs(n) <= MAX_DAYS ? fmt(toUtc(base) + Math.trunc(n) * DAY) : null;
          return r ? <p className="text-lg">結果: <b>{r}</b></p> : <p className="text-lg">計算できません(日数は ±{MAX_DAYS.toLocaleString()} 日まで)</p>;
        })()}
      </section>
    </div>
  );
}
