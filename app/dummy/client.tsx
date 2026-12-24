"use client";
import { useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

// どれも中身のない、ありふれた文。デザインの確認用に、意味が気にならない内容にしている
const JA = [
  "今日は朝から気持ちのよい天気が続いています。",
  "駅前の小さな店では、季節の果物が並び始めました。",
  "新しい予定は、来週の会議であらためて相談します。",
  "窓を開けると、遠くから電車の音が聞こえてきました。",
  "このあたりは、春になると桜の花がきれいに咲きます。",
  "資料はあとで見直して、必要なところだけ書き足します。",
  "週末は家で本を読みながら、のんびり過ごす予定です。",
  "公園のベンチに座って、しばらく空を眺めていました。",
  "夕方になると、商店街は買い物をする人でにぎわいます。",
  "机の上を片付けると、作業がずっとはかどるようになりました。",
  "温かいお茶を飲みながら、次の作業の手順を考えます。",
  "細かい部分は、実際に使ってみてから調整していきます。",
  "川沿いの道は、散歩をするのにちょうどよい長さです。",
  "古い写真を見返すと、懐かしい気持ちになります。",
  "準備ができたら、まずは小さな範囲から試してみましょう。",
  "雨上がりの道には、ところどころ水たまりが残っていました。",
];
const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.".split(". ").map((x) => (x.endsWith(".") ? x : x + "."));

function make(lang: "ja" | "en", chars: number, paras: number) {
  const pool = lang === "ja" ? JA : LOREM;
  const sep = lang === "ja" ? "" : " ";
  const per = Math.max(1, Math.ceil(chars / paras));
  const out: string[] = [];
  let k = Math.floor(Math.random() * pool.length);
  for (let p = 0; p < paras; p++) {
    let s = "";
    while ([...s].length < per) { s += (s ? sep : "") + pool[k % pool.length]; k += 1 + Math.floor(Math.random() * 3); }
    out.push(s);
  }
  return out.join("\n\n");
}

export default function Client() {
  const [lang, setLang] = useState<"ja" | "en">("ja");
  const [chars, setChars] = useState(200);
  const [paras, setParas] = useState(2);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const c = Math.min(20000, Math.max(10, Math.trunc(chars) || 10));
  const p = Math.min(50, Math.max(1, Math.trunc(paras) || 1));
  const gen = () => { setText(make(lang, c, p)); setCopied(false); };
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-1"><input type="radio" checked={lang === "ja"} onChange={() => setLang("ja")} />日本語</label>
        <label className="flex items-center gap-1"><input type="radio" checked={lang === "en"} onChange={() => setLang("en")} />Lorem ipsum</label>
        <label className="flex items-center gap-2">約<input type="number" min={10} max={20000} className={`${input} w-24`} value={chars} onChange={(e) => setChars(+e.target.value)} />文字</label>
        <label className="flex items-center gap-2"><input type="number" min={1} max={50} className={`${input} w-20`} value={paras} onChange={(e) => setParas(+e.target.value)} />段落</label>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={gen}>作る</button>
        <button className={btnSub} onClick={copy} disabled={!text}>{copied ? "コピーしました" : "コピー"}</button>
      </div>
      <textarea readOnly className={`${input} h-56 bg-gray-50`} value={text} placeholder="「作る」を押してください" />
      {text && <p className="text-xs text-gray-500">{[...text.replace(/\n/g, "")].length} 文字</p>}
    </div>
  );
}
