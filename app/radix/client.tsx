"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const BASES = [
  { base: 2, name: "2進数", prefix: "0b", digits: /^[01]+$/ },
  { base: 8, name: "8進数", prefix: "0o", digits: /^[0-7]+$/ },
  { base: 10, name: "10進数", prefix: "", digits: /^[0-9]+$/ },
  { base: 16, name: "16進数", prefix: "0x", digits: /^[0-9a-f]+$/i },
] as const;
type Base = (typeof BASES)[number]["base"];
// 大きすぎる入力で固まらないように、桁数に上限を設ける
const MAX_LEN = 4000;

/** 入力をBigIntに直す。空白・アンダースコア・先頭の 0x などは読み飛ばす */
function parse(raw: string, base: Base): bigint | null {
  const b = BASES.find((x) => x.base === base)!;
  let s = raw.replace(/[\s_,]/g, "");
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1);
  if (b.prefix && s.toLowerCase().startsWith(b.prefix)) s = s.slice(2);
  if (!s || s.length > MAX_LEN || !b.digits.test(s)) return null;
  const v = BigInt(b.prefix + s);
  return neg ? -v : v;
}
/** 4桁(10進数は3桁)ごとに区切って読みやすくする */
function group(s: string, size: number, sep: string) {
  const neg = s.startsWith("-");
  const d = neg ? s.slice(1) : s;
  const out: string[] = [];
  for (let i = d.length; i > 0; i -= size) out.unshift(d.slice(Math.max(0, i - size), i));
  return (neg ? "-" : "") + out.join(sep);
}

export default function Client() {
  const [base, setBase] = useState<Base>(10);
  const [text, setText] = useState("255");
  const [upper, setUpper] = useState(true);
  const v = text.trim() ? parse(text, base) : null;
  const abs = v === null ? null : v < BigInt(0) ? -v : v;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-sm">
        {BASES.map((b) => (
          <button key={b.base} aria-pressed={base === b.base} onClick={() => setBase(b.base)}
            className={`rounded-md border px-3 py-1 ${base === b.base ? "border-accent bg-accent text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {b.name}で入力
          </button>
        ))}
      </div>
      <input className={`${input} font-mono text-lg`} value={text} onChange={(e) => setText(e.target.value)} placeholder="数値を入力" spellCheck={false} />
      {text.trim() && v === null && <p className="text-sm text-red-600">{BASES.find((b) => b.base === base)!.name}として読めませんでした(使える文字と桁数を確認してください)</p>}
      <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />16進数を大文字で表示</label>
      <dl className="space-y-2">
        {BASES.map((b) => {
          let s = v === null ? "" : v.toString(b.base);
          if (b.base === 16 && upper) s = s.toUpperCase();
          const shown = !s ? "-" : b.base === 10 ? group(s, 3, ",") : b.base === 8 ? s : group(s, 4, " ");
          return (
            <div key={b.base} className={`rounded-md p-3 ${b.base === base ? "bg-accent/10" : "bg-gray-100"}`}>
              <dt className="text-xs text-gray-500">{b.name}</dt>
              <dd className="mt-0.5 break-all font-mono">{shown}</dd>
            </div>
          );
        })}
      </dl>
      {abs !== null && <p className="text-sm text-gray-600">ビット数: <b className="text-gray-900">{abs === BigInt(0) ? 1 : abs.toString(2).length}</b>{v !== null && v < BigInt(0) && "(符号を除く)"}</p>}
    </div>
  );
}
