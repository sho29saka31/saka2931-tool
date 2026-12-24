"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

/** 区切り(空白・記号)と大文字の境目で単語に分ける */
function words(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
const STYLES: [string, (w: string[]) => string][] = [
  ["camelCase", (w) => w.map((x, i) => (i ? cap(x) : x)).join("")],
  ["PascalCase", (w) => w.map(cap).join("")],
  ["snake_case", (w) => w.join("_")],
  ["SCREAMING_SNAKE_CASE", (w) => w.join("_").toUpperCase()],
  ["kebab-case", (w) => w.join("-")],
  ["dot.case", (w) => w.join(".")],
  ["Title Case", (w) => w.map(cap).join(" ")],
  ["lower case", (w) => w.join(" ")],
];

export default function Client() {
  const [text, setText] = useState("user profile image url");
  const [copied, setCopied] = useState("");
  // 1行ずつ別々に変換する(変数名をまとめて直せるように)
  const lines = text.split("\n");
  const copy = async (label: string, v: string) => { await navigator.clipboard.writeText(v); setCopied(label); };
  return (
    <div className="space-y-4">
      <textarea className={`${input} h-28 font-mono`} value={text} onChange={(e) => { setText(e.target.value); setCopied(""); }} placeholder="変換したい名前(1行に1つ)" spellCheck={false} />
      <dl className="space-y-2">
        {STYLES.map(([label, fn]) => {
          const v = lines.map((l) => fn(words(l))).join("\n");
          return (
            <div key={label} className="flex items-start gap-3 rounded-md bg-gray-100 p-3">
              <div className="min-w-0 flex-1">
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="mt-0.5 whitespace-pre-wrap break-all font-mono text-sm">{v || "-"}</dd>
              </div>
              <button className="shrink-0 text-xs text-accent hover:underline disabled:opacity-40" onClick={() => copy(label, v)} disabled={!v}>{copied === label ? "コピー済み" : "コピー"}</button>
            </div>
          );
        })}
      </dl>
      <p className="text-xs text-gray-500">英数字以外(日本語など)は区切りとして扱います。</p>
    </div>
  );
}
