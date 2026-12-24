"use client";
import { useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

function rnd(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= limit);
  return b[0] % max;
}

export default function Client() {
  const [list, setList] = useState("");
  const [by, setBy] = useState<"groups" | "size">("groups");
  const [num, setNum] = useState(3);
  const [teams, setTeams] = useState<string[][]>([]);
  const [copied, setCopied] = useState(false);
  const names = list.split("\n").map((s) => s.trim()).filter(Boolean);
  const n = Math.max(1, Math.trunc(num) || 1);
  const groups = Math.min(names.length || 1, by === "groups" ? n : Math.ceil(names.length / n));

  const make = () => {
    const a = [...names];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    // 順番に1人ずつ配るので、班の人数の差は最大1人になる
    const t: string[][] = Array.from({ length: groups }, () => []);
    a.forEach((x, i) => t[i % groups].push(x));
    setTeams(t); setCopied(false);
  };
  const text = teams.map((t, i) => `${i + 1}班(${t.length}人): ${t.join("、")}`).join("\n");
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); };

  return (
    <div className="space-y-4">
      <textarea className={`${input} h-40`} value={list} onChange={(e) => setList(e.target.value)} placeholder={"名前を1行に1人ずつ入力\n例:\n佐藤\n鈴木\n高橋\n田中"} />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="text-gray-600">{names.length} 人</span>
        <label className="flex items-center gap-1"><input type="radio" checked={by === "groups"} onChange={() => setBy("groups")} />班の数で分ける</label>
        <label className="flex items-center gap-1"><input type="radio" checked={by === "size"} onChange={() => setBy("size")} />1班の人数で分ける</label>
        <label className="flex items-center gap-2"><input type="number" min={1} max={100} className={`${input} w-20`} value={num} onChange={(e) => setNum(+e.target.value)} />{by === "groups" ? "班" : "人ずつ"}</label>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={make} disabled={names.length < 2}>{teams.length ? "分け直す" : "分ける"}</button>
        <button className={btnSub} onClick={copy} disabled={!teams.length}>{copied ? "コピーしました" : "結果をコピー"}</button>
      </div>
      {teams.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {teams.map((t, i) => (
            <div key={i} className="rounded-md bg-gray-100 p-3">
              <h2 className="text-sm font-bold">{i + 1}班 <span className="font-normal text-gray-500">{t.length}人</span></h2>
              <ul className="mt-1 text-sm">{t.map((x, j) => <li key={j}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
