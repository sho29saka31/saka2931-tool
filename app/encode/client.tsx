"use client";
import { useState } from "react";
import { btn, btnSub, input } from "../components/ToolShell";

const b64enc = (s: string) => { const b = new TextEncoder().encode(s); let r = ""; b.forEach((x) => (r += String.fromCharCode(x))); return btoa(r); };
const HTML: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const htmlEnc = (s: string) => s.replace(/[&<>"']/g, (c) => HTML[c]);
const htmlDec = (s: string) => new DOMParser().parseFromString(`<!doctype html><body>${s.replace(/</g, "&lt;")}`, "text/html").body.textContent ?? "";
const uniEnc = (s: string) => Array.from(s, (c) => { const cp = c.codePointAt(0)!; return cp < 0x80 ? c : cp > 0xffff ? `\\u{${cp.toString(16)}}` : `\\u${cp.toString(16).padStart(4, "0")}`; }).join("");
const uniDec = (s: string) => s.replace(/\\u\{([0-9a-fA-F]{1,6})\}|\\u([0-9a-fA-F]{4})/g, (_, a, b) => String.fromCodePoint(parseInt(a ?? b, 16)));
const b64dec = (s: string) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0)));

export default function Client() {
  const [text, setText] = useState("");
  const [out, setOut] = useState("");
  const [error, setError] = useState("");
  const run = (fn: (s: string) => string) => {
    try { setOut(fn(text)); setError(""); } catch { setOut(""); setError("変換できませんでした。入力の形式を確認してください。"); }
  };
  return (
    <div className="space-y-3">
      <textarea className={`${input} h-32`} value={text} onChange={(e) => setText(e.target.value)} placeholder="変換したい文字列" spellCheck={false} />
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => run(b64enc)}>Base64 エンコード</button>
        <button className={btnSub} onClick={() => run(b64dec)}>Base64 デコード</button>
        <button className={btn} onClick={() => run(encodeURIComponent)}>URL エンコード</button>
        <button className={btnSub} onClick={() => run(decodeURIComponent)}>URL デコード</button>
        <button className={btn} onClick={() => run(htmlEnc)}>HTML エスケープ</button>
        <button className={btnSub} onClick={() => run(htmlDec)}>HTML アンエスケープ</button>
        <button className={btn} onClick={() => run(uniEnc)}>Unicode エスケープ</button>
        <button className={btnSub} onClick={() => run(uniDec)}>Unicode アンエスケープ</button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <textarea readOnly className={`${input} h-32 bg-gray-50 font-mono`} value={out} placeholder="結果" />
    </div>
  );
}
