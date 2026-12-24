"use client";
import { useEffect, useState } from "react";
import { btnSub, input } from "../components/ToolShell";

const pad = (n: number) => String(n).padStart(2, "0");
const WEEK = "日月火水木金土";
/** ブラウザの時間帯での日時(曜日つき) */
const local = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}(${WEEK[d.getDay()]}) ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
/** datetime-local 入力欄に入れる形 */
const toInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const valid = (d: Date) => !Number.isNaN(d.getTime());

export default function Client() {
  const [now, setNow] = useState<number | null>(null);
  const [epoch, setEpoch] = useState("");
  const [date, setDate] = useState("");
  const [zone, setZone] = useState("");

  useEffect(() => {
    const t = Date.now();
    setNow(t);
    setEpoch(String(Math.floor(t / 1000)));
    setDate(toInput(new Date(t)));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // 12桁以上ならミリ秒とみなす(秒なら西暦5000年ごろまで11桁以内に収まる)
  const raw = epoch.trim();
  const isMs = /^-?\d{12,}$/.test(raw);
  const fromEpoch = /^-?\d+(\.\d+)?$/.test(raw) ? new Date(isMs ? Number(raw) : Number(raw) * 1000) : null;
  const fromDate = date ? new Date(date) : null;

  return (
    <div className="space-y-8">
      <section className="rounded-md bg-gray-100 p-4">
        <p className="text-xs text-gray-500">今のUNIX時間(秒)</p>
        <p className="font-mono text-2xl font-bold">{now === null ? "-" : Math.floor(now / 1000)}</p>
        {now !== null && <p className="mt-1 text-sm text-gray-600">{local(new Date(now))}({zone})</p>}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">UNIX時間 → 日時</h2>
        <div className="flex gap-2">
          <input className={`${input} font-mono`} inputMode="numeric" value={epoch} onChange={(e) => setEpoch(e.target.value)} placeholder="例: 1767225600" />
          <button className={btnSub} onClick={() => now !== null && setEpoch(String(Math.floor(now / 1000)))}>今</button>
        </div>
        {raw && (fromEpoch && valid(fromEpoch) ? (
          <dl className="space-y-1 text-sm">
            <div><dt className="inline text-gray-500">単位: </dt><dd className="inline">{isMs ? "ミリ秒" : "秒"}として読みました</dd></div>
            <div><dt className="inline text-gray-500">この端末の時間帯({zone}): </dt><dd className="inline font-mono font-bold">{local(fromEpoch)}</dd></div>
            <div><dt className="inline text-gray-500">UTC: </dt><dd className="inline font-mono">{fromEpoch.toISOString()}</dd></div>
          </dl>
        ) : <p className="text-sm text-red-600">数字で入力してください(範囲外の値も変換できません)</p>)}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">日時 → UNIX時間</h2>
        <input type="datetime-local" step={1} className={`${input} w-auto`} value={date} onChange={(e) => setDate(e.target.value)} />
        <p className="text-xs text-gray-500">この端末の時間帯({zone})の日時として計算します</p>
        {fromDate && valid(fromDate) && (
          <dl className="space-y-1 text-sm">
            <div><dt className="inline text-gray-500">秒: </dt><dd className="inline font-mono font-bold">{Math.floor(fromDate.getTime() / 1000)}</dd></div>
            <div><dt className="inline text-gray-500">ミリ秒: </dt><dd className="inline font-mono">{fromDate.getTime()}</dd></div>
            <div><dt className="inline text-gray-500">UTC: </dt><dd className="inline font-mono">{fromDate.toISOString()}</dd></div>
          </dl>
        )}
      </section>
    </div>
  );
}
