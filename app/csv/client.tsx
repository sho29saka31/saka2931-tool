"use client";
import { useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

/** RFC 4180 に沿ったCSVの読み取り(ダブルクォート内の区切りや改行に対応) */
function parseCsv(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  const s = text.replace(/\r\n?/g, "\n");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"' && cell === "") q = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
}
const quote = (v: string, sep: string) => (/["\n\r]/.test(v) || v.includes(sep) ? `"${v.replace(/"/g, '""')}"` : v);
const cellText = (v: unknown) => (v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));

export default function Client() {
  const [src, setSrc] = useState("名前,年齢,好きな食べ物\n佐藤,17,カレー\n鈴木,16,\"ラーメン, 餃子\"");
  const [out, setOut] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const sep = src.split("\n")[0].includes("\t") ? "\t" : ",";
  const done = (s: string) => { setOut(s); setError(""); setCopied(false); };

  const toJson = () => {
    const rows = parseCsv(src, sep);
    if (rows.length < 1) return setError("CSVが空です");
    const [head, ...body] = rows;
    done(JSON.stringify(body.map((r) => Object.fromEntries(head.map((h, i) => [h || `列${i + 1}`, r[i] ?? ""]))), null, 2));
  };
  const toMarkdown = () => {
    const rows = parseCsv(src, sep);
    if (rows.length < 1) return setError("CSVが空です");
    const w = Math.max(...rows.map((r) => r.length));
    const line = (r: string[]) => `| ${Array.from({ length: w }, (_, i) => (r[i] ?? "").replace(/\|/g, "\\|").replace(/\n/g, "<br>")).join(" | ")} |`;
    done([line(rows[0]), `| ${Array(w).fill("---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n"));
  };
  const toCsv = () => {
    try {
      const data = JSON.parse(src);
      const list: Record<string, unknown>[] = Array.isArray(data) ? data : [data];
      if (!list.every((x) => x && typeof x === "object" && !Array.isArray(x))) throw new Error();
      const keys = [...new Set(list.flatMap((x) => Object.keys(x)))];
      done([keys, ...list.map((x) => keys.map((k) => cellText(x[k])))].map((r) => r.map((v) => quote(v, ",")).join(",")).join("\n"));
    } catch { setOut(""); setError("JSON(オブジェクトの配列)として読めませんでした"); }
  };
  const copy = async () => { await navigator.clipboard.writeText(out); setCopied(true); };
  return (
    <div className="space-y-3">
      <textarea className={`${input} h-40 font-mono text-sm`} value={src} onChange={(e) => setSrc(e.target.value)} placeholder="CSV(タブ区切りも可)か JSON を貼り付け" spellCheck={false} />
      <p className="text-xs text-gray-500">1行目を見出しとして扱います。区切り: {sep === "\t" ? "タブ" : "カンマ"}(自動判定)。表計算ソフトからコピーした内容はタブ区切りになります。</p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={toJson}>CSV → JSON</button>
        <button className={btn} onClick={toMarkdown}>CSV → Markdown の表</button>
        <button className={btnSub} onClick={toCsv}>JSON → CSV</button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end"><button className={btnSub} onClick={copy} disabled={!out}>{copied ? "コピーしました" : "結果をコピー"}</button></div>
      <textarea readOnly className={`${input} h-48 bg-gray-50 font-mono text-sm`} value={out} placeholder="結果" />
    </div>
  );
}
