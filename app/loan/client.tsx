"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const yen = (n: number) => `${Math.round(n).toLocaleString("ja-JP")} 円`;

function Num({ label, value, set, unit }: { label: string; value: string; set: (s: string) => void; unit: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-24 shrink-0 text-gray-600">{label}</span>
      <input className={input} inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} />
      <span className="w-10 shrink-0 text-gray-500">{unit}</span>
    </label>
  );
}

export default function Client() {
  const [amount, setAmount] = useState("3000");
  const [rate, setRate] = useState("1.5");
  const [years, setYears] = useState("35");
  const [method, setMethod] = useState<"equal" | "principal">("equal");
  const P = Number(amount) * 10000, r = Number(rate) / 100 / 12, n = Math.round(Number(years) * 12);
  const ok = P > 0 && P <= 1e12 && Number(rate) >= 0 && Number(rate) <= 30 && n >= 1 && n <= 600;

  // 年ごとの返済額・利息・残高を積み上げる
  const rows: { year: number; pay: number; interest: number; left: number }[] = [];
  let first = 0, last = 0, total = 0;
  if (ok) {
    const monthly = r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n);
    let left = P;
    for (let m = 1; m <= n; m++) {
      const interest = left * r;
      const principal = method === "equal" ? monthly - interest : P / n;
      const pay = principal + interest;
      left = Math.max(0, left - principal);
      if (m === 1) first = pay;
      if (m === n) last = pay;
      total += pay;
      const y = Math.ceil(m / 12);
      if (!rows[y - 1]) rows[y - 1] = { year: y, pay: 0, interest: 0, left: 0 };
      rows[y - 1].pay += pay; rows[y - 1].interest += interest; rows[y - 1].left = left;
    }
  }
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Num label="借入額" value={amount} set={setAmount} unit="万円" />
        <Num label="金利(年)" value={rate} set={setRate} unit="%" />
        <Num label="返済期間" value={years} set={setYears} unit="年" />
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1"><input type="radio" checked={method === "equal"} onChange={() => setMethod("equal")} />元利均等(毎月同じ額)</label>
          <label className="flex items-center gap-1"><input type="radio" checked={method === "principal"} onChange={() => setMethod("principal")} />元金均等(だんだん減る)</label>
        </div>
      </div>
      {!ok ? <p className="text-sm text-red-600">借入額・金利(0〜30%)・期間(50年まで)を数字で入力してください</p> : (
        <>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">毎月の返済額</dt><dd className="text-lg font-bold">{method === "equal" ? yen(first) : `${yen(first)} → ${yen(last)}`}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">返済総額</dt><dd className="text-lg font-bold">{yen(total)}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">利息の合計</dt><dd className="text-lg font-bold">{yen(total - P)}</dd></div>
          </dl>
          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600">年ごとの返済表を見る</summary>
            <table className="mt-2 w-full text-right font-mono text-xs">
              <thead><tr className="border-b border-gray-300 text-gray-500"><th className="py-1 text-left font-normal">年</th><th className="font-normal">返済額</th><th className="font-normal">うち利息</th><th className="font-normal">残高</th></tr></thead>
              <tbody>{rows.map((x) => <tr key={x.year} className="border-b border-gray-200"><td className="py-1 text-left">{x.year}</td><td>{yen(x.pay)}</td><td>{yen(x.interest)}</td><td>{yen(x.left)}</td></tr>)}</tbody>
            </table>
          </details>
        </>
      )}
      <p className="text-xs text-gray-500">ボーナス払いや手数料、金利の変動は含まない概算です。実際の返済額は金融機関にご確認ください。</p>
    </div>
  );
}
