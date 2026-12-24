"use client";
import { useEffect, useState } from "react";
import { input } from "../components/ToolShell";

const ZONES: [string, string][] = [
  ["Asia/Tokyo", "日本(東京)"], ["Asia/Seoul", "韓国(ソウル)"], ["Asia/Shanghai", "中国(北京・上海)"], ["Asia/Taipei", "台湾(台北)"],
  ["Asia/Singapore", "シンガポール"], ["Asia/Bangkok", "タイ(バンコク)"], ["Asia/Kolkata", "インド"], ["Asia/Dubai", "UAE(ドバイ)"],
  ["Europe/London", "イギリス(ロンドン)"], ["Europe/Paris", "フランス(パリ)"], ["Europe/Berlin", "ドイツ(ベルリン)"],
  ["America/New_York", "アメリカ東部(ニューヨーク)"], ["America/Chicago", "アメリカ中部(シカゴ)"], ["America/Los_Angeles", "アメリカ西部(ロサンゼルス)"],
  ["Pacific/Honolulu", "ハワイ"], ["America/Sao_Paulo", "ブラジル(サンパウロ)"], ["Australia/Sydney", "オーストラリア(シドニー)"], ["UTC", "協定世界時(UTC)"],
];

/** あるタイムゾーンでの、その瞬間の年月日時分 */
function parts(t: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short" }).formatToParts(t).map((x) => [x.type, x.value]));
  return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, wd: p.weekday as string };
}
/** タイムゾーン tz で「y-m-d h:m」と表示される瞬間を求める(夏時間にも対応) */
function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number, tz: string) {
  const want = Date.UTC(y, mo - 1, d, h, mi);
  let t = want;
  for (let i = 0; i < 3; i++) {
    const p = parts(t, tz);
    t += want - Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
  }
  return t;
}
const WD: Record<string, string> = { Sun: "日", Mon: "月", Tue: "火", Wed: "水", Thu: "木", Fri: "金", Sat: "土" };
const pad = (n: number) => String(n).padStart(2, "0");
const offset = (t: number, tz: string) => {
  const p = parts(t, tz);
  const m = Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - Math.floor(t / 60000) * 60000) / 60000);
  return `UTC${m >= 0 ? "+" : "-"}${Math.floor(Math.abs(m) / 60)}${m % 60 ? ":" + pad(Math.abs(m) % 60) : ""}`;
};

export default function Client() {
  const [zone, setZone] = useState("Asia/Tokyo");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  useEffect(() => {
    const p = parts(Date.now(), "Asia/Tokyo");
    setDate(`${p.y}-${pad(p.mo)}-${pad(p.d)}`); setTime(`${pad(p.h)}:${pad(p.mi)}`);
  }, []);
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const ok = [y, mo, d, h, mi].every(Number.isFinite);
  const t = ok ? zonedToUtc(y, mo, d, h, mi, zone) : null;
  const base = t !== null ? parts(t, zone) : null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <select className={`${input} w-auto`} value={zone} onChange={(e) => setZone(e.target.value)}>
          {ZONES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <span>の</span>
        <input type="date" className={`${input} w-auto`} value={date} onChange={(e) => setDate(e.target.value)} />
        <input type="time" className={`${input} w-auto`} value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      {t !== null && base && (
        <table className="w-full text-left text-sm">
          <tbody>
            {ZONES.map(([id, name]) => {
              const p = parts(t, id);
              const dayDiff = Math.round((Date.UTC(p.y, p.mo - 1, p.d) - Date.UTC(base.y, base.mo - 1, base.d)) / 86400000);
              return (
                <tr key={id} className={`border-b border-gray-200 ${id === zone ? "bg-accent/10 font-bold" : ""}`}>
                  <td className="py-1.5 pl-2 pr-3">{name}</td>
                  <td className="py-1.5 pr-3 font-mono">{p.mo}/{p.d}({WD[p.wd]}) {pad(p.h)}:{pad(p.mi)}{dayDiff !== 0 && <span className="ml-1 text-xs font-normal text-amber-700">{dayDiff > 0 ? "翌日" : "前日"}</span>}</td>
                  <td className="py-1.5 font-mono text-xs text-gray-500">{offset(t, id)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="text-xs text-gray-500">夏時間(サマータイム)も、その日付に合わせて計算します。</p>
    </div>
  );
}
