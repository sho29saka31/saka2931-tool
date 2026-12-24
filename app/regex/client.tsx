"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const FLAGS: [string, string][] = [["g", "すべて"], ["i", "大文字小文字を区別しない"], ["m", "複数行"], ["s", ". が改行にも当たる"], ["u", "Unicode"]];
// 一覧に出す件数の上限(大量に当たったときに画面が重くならないように)
const MAX = 500;

type Hit = { index: number; text: string; groups: (string | undefined)[] };

function findAll(re: RegExp, text: string, all: boolean): Hit[] {
  const hits: Hit[] = [];
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let m: RegExpExecArray | null;
  while ((m = g.exec(text)) && hits.length < MAX) {
    hits.push({ index: m.index, text: m[0], groups: m.slice(1) });
    if (!all) break;
    // 空文字に当たったときは1文字進めないと止まらなくなる
    if (m[0] === "") g.lastIndex += re.unicode && (text.codePointAt(g.lastIndex) ?? 0) > 0xffff ? 2 : 1;
  }
  return hits;
}

export default function Client() {
  const [pattern, setPattern] = useState("\\d{3}-\\d{4}");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("〒100-0001 東京都千代田区\n〒530-0001 大阪府大阪市北区");
  const [replacement, setReplacement] = useState("");

  let re: RegExp | null = null;
  let error = "";
  try { if (pattern) re = new RegExp(pattern, flags); } catch (e) { error = e instanceof Error ? e.message : "正規表現が正しくありません"; }
  const hits = re ? findAll(re, text, flags.includes("g")) : [];

  const parts: React.ReactNode[] = [];
  let pos = 0;
  hits.forEach((h, i) => {
    if (h.index > pos) parts.push(text.slice(pos, h.index));
    parts.push(<mark key={i} className="rounded-sm bg-yellow-200 text-gray-900">{h.text || "\u200b"}</mark>);
    pos = h.index + h.text.length;
  });
  parts.push(text.slice(pos));

  const toggle = (f: string) => setFlags(flags.includes(f) ? flags.replace(f, "") : flags + f);
  return (
    <div className="space-y-4">
      <label className="block text-sm">
        <span className="text-gray-600">正規表現</span>
        <div className="mt-1 flex items-center gap-1 font-mono">
          <span className="text-gray-400">/</span>
          <input className={`${input} font-mono`} value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} />
          <span className="text-gray-400">/{flags}</span>
        </div>
      </label>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {FLAGS.map(([f, label]) => (
          <label key={f} className="flex items-center gap-1">
            <input type="checkbox" checked={flags.includes(f)} onChange={() => toggle(f)} /><span className="font-mono">{f}</span> {label}
          </label>
        ))}
      </div>
      <label className="block text-sm">
        <span className="text-gray-600">確かめる文章</span>
        <textarea className={`${input} mt-1 h-32`} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
      {error ? <p className="text-sm text-red-600">エラー: {error}</p> : (
        <div>
          <p className="text-sm text-gray-600">当たった数: <b className="text-gray-900">{hits.length}{hits.length >= MAX && " 件以上"}</b></p>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-md bg-gray-100 p-3 text-sm">{parts}</pre>
          {hits.length > 0 && (
            <ol className="mt-3 max-h-64 space-y-1 overflow-auto text-sm">
              {hits.map((h, i) => (
                <li key={i} className="font-mono">
                  <span className="text-gray-400">{i + 1}. [{h.index}]</span> {JSON.stringify(h.text)}
                  {h.groups.length > 0 && <span className="text-gray-500"> ({h.groups.map((g, j) => `$${j + 1}=${g === undefined ? "なし" : JSON.stringify(g)}`).join(", ")})</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      <section className="space-y-2 border-t border-gray-200 pt-4">
        <h2 className="font-semibold">置換</h2>
        <input className={`${input} font-mono`} value={replacement} onChange={(e) => setReplacement(e.target.value)} placeholder="置き換える文字列($1 でグループを使えます)" spellCheck={false} />
        <textarea readOnly className={`${input} h-28 bg-gray-50 font-mono`} value={re && !error ? text.replace(re, replacement) : ""} placeholder="置換の結果" />
      </section>
    </div>
  );
}
