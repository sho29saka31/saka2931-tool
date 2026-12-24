"use client";
import { useEffect, useState } from "react";
import { input } from "../components/ToolShell";

/** 元号と、その始まりの日(グレゴリオ暦)。明治は改暦前のため、明治元年=1868年として年単位で扱う */
const ERAS = [
  { name: "明治", y: 1868, m: 1, d: 25 },
  { name: "大正", y: 1912, m: 7, d: 30 },
  { name: "昭和", y: 1926, m: 12, d: 25 },
  { name: "平成", y: 1989, m: 1, d: 8 },
  { name: "令和", y: 2019, m: 5, d: 1 },
];
const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const ANIMALS = ["ねずみ", "うし", "とら", "う", "たつ", "み", "うま", "ひつじ", "さる", "とり", "いぬ", "いのしし"];

const nen = (n: number) => (n === 1 ? "元年" : `${n}年`);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const eto = (y: number) => `${STEMS[mod(y - 4, 10)]}${BRANCHES[mod(y - 4, 12)]}(${ANIMALS[mod(y - 4, 12)]}年)`;
const key = (y: number, m: number, d: number) => y * 10000 + m * 100 + d;
/** 改元の前日(「○月○日まで」の表示用) */
const dayBefore = (y: number, m: number, d: number) => { const t = new Date(Date.UTC(y, m - 1, d - 1)); return `${t.getUTCMonth() + 1}月${t.getUTCDate()}日`; };

/** 西暦の年にかかる元号をすべて返す(改元の年は2つ) */
function erasOfYear(y: number) {
  return ERAS.flatMap((e, i) => {
    const next = ERAS[i + 1];
    if (y < e.y || (next && y > next.y)) return [];
    if (next && y === next.y && next.m === 1 && next.d === 1) return [];
    return [{ name: e.name, n: y - e.y + 1, from: y === e.y && i > 0 ? `${e.m}月${e.d}日から` : "", to: next && y === next.y ? `${dayBefore(next.y, next.m, next.d)}まで` : "" }];
  });
}
/** 日付の和暦表記 */
function warekiOfDate(y: number, m: number, d: number) {
  const k = key(y, m, d);
  const e = [...ERAS].reverse().find((x) => k >= key(x.y, x.m, x.d));
  return e ? `${e.name}${nen(y - e.y + 1)}${m}月${d}日` : "明治より前";
}
const parseDate = (s: string) => { const [y, m, d] = s.split("-").map(Number); return y && m && d ? { y, m, d } : null; };

export default function Client() {
  const [year, setYear] = useState("2000");
  const [era, setEra] = useState("平成");
  const [eraYear, setEraYear] = useState("12");
  const [birth, setBirth] = useState("2000-04-01");
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)); }, []);

  const y = Number(year);
  const yearOk = Number.isInteger(y) && y >= 1868 && y <= 9999;
  const ei = ERAS.findIndex((e) => e.name === era);
  const n = Number(eraYear);
  const last = ERAS[ei + 1] ? ERAS[ei + 1].y - ERAS[ei].y + 1 : Infinity;
  const western = Number.isInteger(n) && n >= 1 && n <= last ? ERAS[ei].y + n - 1 : null;

  const b = parseDate(birth), t = parseDate(today);
  let age: number | null = null;
  if (b && t) {
    age = t.y - b.y - (key(0, t.m, t.d) < key(0, b.m, b.d) ? 1 : 0);
    if (key(t.y, t.m, t.d) < key(b.y, b.m, b.d)) age = null;
  }

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h2 className="font-semibold">西暦 → 和暦</h2>
        <label className="flex items-center gap-2 text-sm">
          <input className={`${input} w-32`} inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} />年
        </label>
        {year && (yearOk ? (
          <div className="text-lg">
            {erasOfYear(y).map((e) => (
              <p key={e.name}><b>{e.name}{nen(e.n)}</b>{(e.from || e.to) && <span className="ml-2 text-sm text-gray-500">({e.from}{e.to})</span>}</p>
            ))}
            <p className="text-sm text-gray-600">干支: {eto(y)}</p>
          </div>
        ) : <p className="text-sm text-red-600">1868年(明治元年)以降の年を入力してください</p>)}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">和暦 → 西暦</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select className={`${input} w-auto`} value={era} onChange={(e) => setEra(e.target.value)}>
            {ERAS.map((e) => <option key={e.name}>{e.name}</option>)}
          </select>
          <input className={`${input} w-24`} inputMode="numeric" value={eraYear} onChange={(e) => setEraYear(e.target.value)} />年
        </div>
        {eraYear && (western !== null
          ? <p className="text-lg">西暦 <b>{western}年</b><span className="ml-2 text-sm text-gray-600">干支: {eto(western)}</span></p>
          : <p className="text-sm text-red-600">{era}は{Number.isFinite(last) ? `${last}年まで` : "1年から"}です</p>)}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">年齢計算</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex items-center gap-2">生年月日 <input type="date" className={`${input} w-auto`} value={birth} onChange={(e) => setBirth(e.target.value)} /></label>
          <label className="flex items-center gap-2">基準日 <input type="date" className={`${input} w-auto`} value={today} onChange={(e) => setToday(e.target.value)} /></label>
        </div>
        {b && t && (age === null ? <p className="text-sm text-red-600">基準日が生年月日より前です</p> : (
          <div className="space-y-1">
            <p className="text-lg">満 <b>{age}</b> 歳<span className="ml-3 text-sm text-gray-600">数え年 {t.y - b.y + 1} 歳</span></p>
            <p className="text-sm text-gray-600">生まれ: {warekiOfDate(b.y, b.m, b.d)} / 干支 {eto(b.y)}</p>
          </div>
        ))}
        <p className="text-xs text-gray-500">干支は1月1日で切り替わるものとして表示しています(立春で切り替える考え方もあります)。</p>
      </section>
    </div>
  );
}
