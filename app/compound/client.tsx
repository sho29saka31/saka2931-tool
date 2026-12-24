"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const yen = (n: number) => `${Math.round(n).toLocaleString("ja-JP")} 円`;

function Num({ label, value, set, unit }: { label: string; value: string; set: (s: string) => void; unit: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-28 shrink-0 text-gray-600">{label}</span>
      <input className={input} inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} />
      <span className="w-10 shrink-0 text-gray-500">{unit}</span>
    </label>
  );
}

export default function Client() {
  const [initial, setInitial] = useState("0");
  const [monthly, setMonthly] = useState("30000");
  const [rate, setRate] = useState("3");
  const [years, setYears] = useState("20");
  const P = Number(initial), M = Number(monthly), y = Math.round(Number(years));
  const r = Number(rate) / 100 / 12;
  const ok = P >= 0 && M >= 0 && P + M > 0 && Number(rate) >= -20 && Number(rate) <= 30 && y >= 1 && y <= 80;

  // 毎月はじめに積み立て、月ごとに複利で増えるものとして計算する
  const rows: { year: number; paid: number; value: number }[] = [];
  if (ok) {
    let value = P, paid = P;
    for (let m = 1; m <= y * 12; m++) {
      value = (value + M) * (1 + r);
      paid += M;
      if (m % 12 === 0) rows.push({ year: m / 12, paid, value });
    }
  }
  const end = rows[rows.length - 1];
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Num label="はじめの金額" value={initial} set={setInitial} unit="円" />
        <Num label="毎月の積立額" value={monthly} set={setMonthly} unit="円" />
        <Num label="想定の利回り(年)" value={rate} set={setRate} unit="%" />
        <Num label="期間" value={years} set={setYears} unit="年" />
      </div>
      {!ok || !end ? <p className="text-sm text-red-600">金額・利回り・期間(80年まで)を数字で入力してください</p> : (
        <>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">{y}年後の金額</dt><dd className="text-lg font-bold">{yen(end.value)}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">積み立てた元本</dt><dd className="text-lg font-bold">{yen(end.paid)}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">増えた分(運用益)</dt><dd className={`text-lg font-bold ${end.value < end.paid ? "text-red-600" : ""}`}>{yen(end.value - end.paid)}</dd></div>
          </dl>
          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600">年ごとの推移を見る</summary>
            <table className="mt-2 w-full text-right font-mono text-xs">
              <thead><tr className="border-b border-gray-300 text-gray-500"><th className="py-1 text-left font-normal">年</th><th className="font-normal">元本</th><th className="font-normal">金額</th></tr></thead>
              <tbody>{rows.map((x) => <tr key={x.year} className="border-b border-gray-200"><td className="py-1 text-left">{x.year}</td><td>{yen(x.paid)}</td><td>{yen(x.value)}</td></tr>)}</tbody>
            </table>
          </details>
        </>
      )}
      <p className="text-xs text-gray-500">利回りが毎年一定で、税金や手数料がかからないとした場合のシミュレーションです。実際の運用成果を約束するものではありません。</p>
    </div>
  );
}
