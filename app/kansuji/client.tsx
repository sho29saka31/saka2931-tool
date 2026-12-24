"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const DIGITS = "〇一二三四五六七八九";
const DAIJI = ["零", "壱", "弐", "参", "四", "五", "六", "七", "八", "九"];
const BIG = ["", "万", "億", "兆", "京"];
const BIG_DAIJI = ["", "萬", "億", "兆", "京"];

/** 4桁ぶん(0〜9999)を漢数字にする */
function small(n: number, daiji: boolean, leading: boolean) {
  const units = daiji ? ["", "拾", "百", "阡"] : ["", "十", "百", "千"];
  let s = "";
  for (let i = 3; i >= 0; i--) {
    const d = Math.floor(n / 10 ** i) % 10;
    if (!d) continue;
    // 普通の表記では「一十」「一百」の一を省き、千は先頭のときだけ省く(千円・一万一千円)。大字(書類用)では省かない
    const omit = d === 1 && (i === 1 || i === 2 || (i === 3 && leading));
    const digit = daiji ? DAIJI[d] : omit ? "" : DIGITS[d];
    s += digit + units[i];
  }
  return s;
}
function toKansuji(v: bigint, daiji: boolean) {
  if (v === BigInt(0)) return daiji ? "零" : "〇";
  let s = "";
  let i = 0;
  while (v > BigInt(0)) {
    const part = Number(v % BigInt(10000));
    if (part) s = small(part, daiji, v < BigInt(10000)) + (daiji ? BIG_DAIJI : BIG)[i] + s;
    v /= BigInt(10000);
    i++;
  }
  return s;
}

const VAL: Record<string, number> = { 〇: 0, 零: 0, 一: 1, 壱: 1, 壹: 1, 二: 2, 弐: 2, 貳: 2, 三: 3, 参: 3, 參: 3, 四: 4, 肆: 4, 五: 5, 伍: 5, 六: 6, 陸: 6, 七: 7, 漆: 7, 八: 8, 捌: 8, 九: 9, 玖: 9 };
const UNIT: Record<string, number> = { 十: 10, 拾: 10, 百: 100, 佰: 100, 千: 1000, 阡: 1000, 仟: 1000 };
const BIGU: Record<string, number> = { 万: 1, 萬: 1, 億: 2, 兆: 3, 京: 4 };

/** 漢数字を数字に戻す。「二〇二六」のような並べ書きにも対応 */
function fromKansuji(raw: string): bigint | null {
  const s = raw.replace(/[\s,金円也]/g, "");
  if (!s) return null;
  if ([...s].every((c) => c in VAL)) return BigInt([...s].map((c) => VAL[c]).join(""));
  let total = BigInt(0), section = 0, digit = -1;
  for (const c of s) {
    if (c in VAL) { if (digit >= 0) return null; digit = VAL[c]; }
    else if (c in UNIT) { section += (digit < 0 ? 1 : digit) * UNIT[c]; digit = -1; }
    else if (c in BIGU) { total += BigInt(section + Math.max(digit, 0)) * BigInt(10) ** BigInt(4 * BIGU[c]); section = 0; digit = -1; }
    else if (/[0-9]/.test(c)) return null;
    else return null;
  }
  return total + BigInt(section + Math.max(digit, 0));
}

export default function Client() {
  const [num, setNum] = useState("12345");
  const [kan, setKan] = useState("三千五百二十一");
  const clean = num.replace(/[,\s]/g, "");
  const n = /^\d{1,20}$/.test(clean) ? BigInt(clean) : null;
  const back = fromKansuji(kan);
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h2 className="font-semibold">数字 → 漢数字</h2>
        <input className={`${input} font-mono`} inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} placeholder="例: 12345" />
        {num && (n === null ? <p className="text-sm text-red-600">0以上の整数(20桁まで)を入力してください</p> : (
          <dl className="space-y-2">
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">漢数字</dt><dd className="text-lg font-bold">{toKansuji(n, false)}</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">大字(領収書・のし袋など)</dt><dd className="text-lg font-bold">{toKansuji(n, true)}</dd><dd className="mt-1 text-sm text-gray-600">金額なら「金{toKansuji(n, true)}円也」</dd></div>
            <div className="rounded-md bg-gray-100 p-3"><dt className="text-xs text-gray-500">位取りなし(年号など)</dt><dd className="text-lg font-bold">{[...clean].map((c) => DIGITS[+c]).join("")}</dd></div>
          </dl>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">漢数字 → 数字</h2>
        <input className={input} value={kan} onChange={(e) => setKan(e.target.value)} placeholder="例: 三千五百二十一、壱萬円" />
        {kan && (back === null ? <p className="text-sm text-red-600">読み取れませんでした</p> : <p className="text-lg">= <b className="font-mono">{back.toLocaleString("ja-JP")}</b></p>)}
      </section>
    </div>
  );
}
