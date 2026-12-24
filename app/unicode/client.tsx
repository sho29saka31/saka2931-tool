"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

// 見えない、または見分けにくいので、コピペのトラブルの元になりやすい文字
const SPECIAL: Record<number, string> = {
  0x09: "タブ", 0x0a: "改行(LF)", 0x0d: "改行(CR)", 0x20: "半角スペース", 0x3000: "全角スペース", 0xa0: "改行しないスペース(NBSP)",
  0x200b: "ゼロ幅スペース", 0x200c: "ゼロ幅非接合子", 0x200d: "ゼロ幅接合子", 0x2060: "ワードジョイナー", 0xfeff: "BOM / ゼロ幅NBSP",
  0x00ad: "ソフトハイフン", 0x200e: "左から右マーク", 0x200f: "右から左マーク", 0x202e: "右から左の上書き",
  0x2028: "行区切り", 0x2029: "段落区切り", 0x2212: "マイナス記号(−)", 0x2010: "ハイフン(‐)", 0x2013: "ENダッシュ(–)", 0x2014: "EMダッシュ(—)",
  0xff5e: "全角チルダ(~)", 0x301c: "波ダッシュ(〜)",
};
const INVISIBLE = new Set([0x200b, 0x200c, 0x200d, 0x2060, 0xfeff, 0x00ad, 0x200e, 0x200f, 0x202e]);

function kind(cp: number): string {
  if (SPECIAL[cp]) return SPECIAL[cp];
  const c = String.fromCodePoint(cp);
  if (cp < 0x20 || (cp >= 0x7f && cp < 0xa0)) return "制御文字";
  if (cp >= 0xfe00 && cp <= 0xfe0f) return "異体字セレクタ";
  if (cp >= 0xe0100 && cp <= 0xe01ef) return "異体字セレクタ(漢字)";
  if (RE_MARK.test(c)) return "結合文字(前の文字にくっつく)";
  if (RE_EMOJI.test(c)) return "絵文字";
  if (/[ぁ-ゖ]/.test(c)) return "ひらがな";
  if (/[ァ-ヺー]/.test(c)) return "カタカナ";
  if (/[ｦ-ﾟ]/.test(c)) return "半角カタカナ";
  if (RE_HAN.test(c)) return "漢字";
  if (/[Ａ-Ｚａ-ｚ０-９]/.test(c)) return "全角英数字";
  if (/[A-Za-z0-9]/.test(c)) return "半角英数字";
  if (/[\uE000-\uF8FF]/.test(c) || cp >= 0xf0000) return "私用領域(環境で表示が変わる)";
  return RE_PUNCT.test(c) || RE_SYM.test(c) ? "記号" : "その他";
}
// \p{...} は ES2018 の機能なので、tsconfig の target(ES2017)に合わせて文字列から作る
const P = (prop: string) => new RegExp(`\\p{${prop}}`, "u");
const RE_MARK = P("M"), RE_EMOJI = P("Extended_Pictographic"), RE_HAN = P("Script=Han"), RE_PUNCT = P("P"), RE_SYM = P("S");
const hex = (cp: number) => "U+" + cp.toString(16).toUpperCase().padStart(4, "0");
const utf8 = (c: string) => Array.from(new TextEncoder().encode(c), (b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
const MAX = 500;

export default function Client() {
  const [text, setText] = useState("Hello\u200b ワールド\u3000!");
  const [copied, setCopied] = useState(false);
  const chars = Array.from(text);
  const shown = chars.slice(0, MAX);
  const hidden = chars.filter((c) => INVISIBLE.has(c.codePointAt(0)!)).length;
  const cleaned = chars.filter((c) => !INVISIBLE.has(c.codePointAt(0)!)).join("");
  const copy = async () => { await navigator.clipboard.writeText(cleaned); setCopied(true); };
  return (
    <div className="space-y-4">
      <textarea className={`${input} h-28`} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} placeholder="調べたい文字を貼り付け" spellCheck={false} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-gray-600">{chars.length} 文字{hidden > 0 && <b className="ml-2 text-red-600">見えない文字が {hidden} 個あります</b>}</span>
        {hidden > 0 && <button className={btnSub} onClick={copy}>{copied ? "コピーしました" : "見えない文字を消してコピー"}</button>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-gray-300 text-xs text-gray-500"><th className="py-1 font-normal">文字</th><th className="font-normal">コード</th><th className="font-normal">種類</th><th className="font-normal">UTF-8</th></tr></thead>
          <tbody>
            {shown.map((c, i) => {
              const cp = c.codePointAt(0)!;
              const warn = INVISIBLE.has(cp) || kind(cp) === "制御文字";
              return (
                <tr key={i} className={`border-b border-gray-200 ${warn ? "bg-red-50" : ""}`}>
                  <td className="py-1 text-lg">{/\s/.test(c) || warn ? <span className="text-xs text-gray-400">(空白)</span> : c}</td>
                  <td className="font-mono text-xs">{hex(cp)}</td>
                  <td className={warn ? "font-bold text-red-700" : ""}>{kind(cp)}</td>
                  <td className="font-mono text-xs text-gray-500">{utf8(c)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {chars.length > MAX && <p className="mt-2 text-xs text-gray-500">先頭の {MAX} 文字だけを表示しています。</p>}
      </div>
    </div>
  );
}
