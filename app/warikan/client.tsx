"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const UNITS = [1, 10, 100, 500, 1000];
const yen = (n: number) => `${n.toLocaleString("ja-JP")} 円`;

export default function Client() {
  const [total, setTotal] = useState("12800");
  const [people, setPeople] = useState("3");
  const [unit, setUnit] = useState(100);
  const t = Math.round(Number(total.replace(/[,，円\s]/g, "")));
  const p = Number(people);
  const ok = Number.isFinite(t) && t > 0 && t <= 1e12 && Number.isInteger(p) && p >= 1 && p <= 1000;

  const up = ok ? Math.ceil(t / p / unit) * unit : 0;
  const down = ok ? Math.floor(t / p / unit) * unit : 0;
  const rest = ok ? t - down * (p - 1) : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm">
          <span className="w-20 shrink-0 text-gray-600">合計金額</span>
          <input className={input} inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} /><span className="text-gray-500">円</span>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="w-20 shrink-0 text-gray-600">人数</span>
          <input className={input} inputMode="numeric" value={people} onChange={(e) => setPeople(e.target.value)} /><span className="text-gray-500">人</span>
        </label>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="w-20 shrink-0 text-gray-600">まとめる単位</span>
          {UNITS.map((u) => (
            <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)}
              className={`rounded-md border px-3 py-1 ${unit === u ? "border-accent bg-accent text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>
              {u.toLocaleString("ja-JP")}円
            </button>
          ))}
        </div>
      </div>
      {!ok ? <p className="text-sm text-red-600">合計金額と人数(1〜1000人)を数字で入力してください</p> : (
        <>
          <p className="text-sm text-gray-600">ぴったり割ると 1人 {(t / p).toLocaleString("ja-JP", { maximumFractionDigits: 2 })} 円</p>
          <section className="rounded-md bg-gray-100 p-4">
            <h2 className="text-sm font-semibold">全員が同じ額を払う</h2>
            <p className="mt-1 text-lg">1人 <b>{yen(up)}</b></p>
            <p className="text-sm text-gray-600">集まる額 {yen(up * p)}{up * p > t && <>(<b>{yen(up * p - t)}</b> 余ります)</>}</p>
          </section>
          {p > 1 && (
            <section className="rounded-md bg-gray-100 p-4">
              <h2 className="text-sm font-semibold">1人(幹事など)が端数を引き受ける</h2>
              <p className="mt-1 text-lg">{p - 1}人は <b>{yen(down)}</b>、1人は <b>{yen(rest)}</b></p>
              <p className="text-sm text-gray-600">合計 {yen(down * (p - 1) + rest)}(過不足なし)</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
