"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

type Sort = "none" | "asc" | "desc" | "reverse";
const SORTS: [Sort, string][] = [["none", "そのまま"], ["asc", "昇順"], ["desc", "降順"], ["reverse", "逆順"]];
const collator = new Intl.Collator("ja", { numeric: true });

export default function Client() {
  const [text, setText] = useState("");
  const [trim, setTrim] = useState(true);
  const [noBlank, setNoBlank] = useState(true);
  const [unique, setUnique] = useState(false);
  const [sort, setSort] = useState<Sort>("none");
  const [number, setNumber] = useState(false);
  const [copied, setCopied] = useState(false);

  let lines = text === "" ? [] : text.replace(/\r\n?/g, "\n").split("\n");
  const before = lines.length;
  if (trim) lines = lines.map((l) => l.trim());
  if (noBlank) lines = lines.filter((l) => l.trim() !== "");
  if (unique) lines = [...new Set(lines)];
  if (sort === "asc") lines = [...lines].sort(collator.compare);
  if (sort === "desc") lines = [...lines].sort((a, b) => collator.compare(b, a));
  if (sort === "reverse") lines = [...lines].reverse();
  const width = String(lines.length).length;
  const out = (number ? lines.map((l, i) => `${String(i + 1).padStart(width, " ")}. ${l}`) : lines).join("\n");
  const copy = async () => { await navigator.clipboard.writeText(out); setCopied(true); };

  const check = (label: string, value: boolean, set: (v: boolean) => void) => (
    <label className="flex items-center gap-1">
      <input type="checkbox" checked={value} onChange={(e) => { set(e.target.checked); setCopied(false); }} />{label}
    </label>
  );
  return (
    <div className="space-y-3">
      <textarea className={`${input} h-48`} value={text} onChange={(e) => { setText(e.target.value); setCopied(false); }} placeholder="整理したいテキスト(1行に1項目)" spellCheck={false} />
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {check("前後の空白を取る", trim, setTrim)}
        {check("空行を消す", noBlank, setNoBlank)}
        {check("重複した行を消す", unique, setUnique)}
        {check("行番号をつける", number, setNumber)}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-gray-600">並べ替え</span>
        {SORTS.map(([id, label]) => (
          <button key={id} aria-pressed={sort === id} onClick={() => { setSort(id); setCopied(false); }}
            className={`rounded-md border px-3 py-1 ${sort === id ? "border-accent bg-accent text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{before} 行 → <b className="text-gray-900">{lines.length}</b> 行</span>
        <button className={btnSub} onClick={copy} disabled={!out}>{copied ? "コピーしました" : "結果をコピー"}</button>
      </div>
      <textarea readOnly className={`${input} h-48 bg-gray-50 font-mono`} value={out} placeholder="結果" />
    </div>
  );
}
