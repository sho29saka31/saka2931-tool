"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const pct = (p: number) => `${(p * 100).toFixed(p > 0.9999 || p < 0.0001 ? 4 : 2)} %`;

export default function Client() {
  const [rate, setRate] = useState("1");
  const [tries, setTries] = useState("100");
  const p = Number(rate) / 100;
  const n = Math.trunc(Number(tries));
  const ok = p > 0 && p <= 1 && n >= 1 && n <= 1e7;
  const atLeast = ok ? 1 - (1 - p) ** n : 0;
  const need = (target: number) => (p >= 1 ? 1 : Math.ceil(Math.log(1 - target) / Math.log(1 - p)));
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm"><span className="w-28 shrink-0 text-gray-600">1回で当たる確率</span><input className={`${input} w-32`} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />%</label>
        <label className="flex items-center gap-2 text-sm"><span className="w-28 shrink-0 text-gray-600">挑戦する回数</span><input className={`${input} w-32`} inputMode="numeric" value={tries} onChange={(e) => setTries(e.target.value)} />回</label>
      </div>
      {!ok ? <p className="text-sm text-red-600">確率(0より大きく100%以下)と回数を入力してください</p> : (
        <>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">{n}回で1回以上当たる確率</dt><dd className="text-2xl font-bold">{pct(atLeast)}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">{n}回とも外れる確率</dt><dd className="text-2xl font-bold">{pct(1 - atLeast)}</dd></div>
          </dl>
          <p className="text-sm text-gray-600">当たる回数の平均(期待値): <b className="text-gray-900">{(n * p).toLocaleString("ja-JP", { maximumFractionDigits: 2 })} 回</b></p>
          <div>
            <h2 className="text-sm font-semibold">1回以上当てるのに必要な回数</h2>
            <ul className="mt-1 space-y-0.5 text-sm">
              {[0.5, 0.8, 0.9, 0.95, 0.99].map((t) => <li key={t}>{t * 100}% の確率で当てるには <b>{need(t).toLocaleString()} 回</b></li>)}
            </ul>
          </div>
        </>
      )}
      <p className="text-xs text-gray-500">毎回の確率が同じで、前の結果に左右されない場合(くじ、ゲームの抽選など)の計算です。確率が1%でも、100回で必ず当たるわけではありません。</p>
    </div>
  );
}
