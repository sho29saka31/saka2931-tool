"use client";
import { useEffect, useState } from "react";
import { btnSub } from "../components/ToolShell";

function detect(ua: string) {
  const os = /Windows NT 10/.test(ua) ? "Windows 10 / 11" : /Windows/.test(ua) ? "Windows" : /iPhone|iPad|iPod/.test(ua) ? "iOS / iPadOS" : /Mac OS X/.test(ua) ? "macOS(または iPad)" : /Android/.test(ua) ? "Android" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "不明";
  const m = (re: RegExp) => ua.match(re)?.[1];
  const browser = m(/Edg\/([\d.]+)/) ? `Microsoft Edge ${m(/Edg\/([\d.]+)/)}`
    : m(/OPR\/([\d.]+)/) ? `Opera ${m(/OPR\/([\d.]+)/)}`
    : m(/Firefox\/([\d.]+)/) ? `Firefox ${m(/Firefox\/([\d.]+)/)}`
    : m(/CriOS\/([\d.]+)/) ? `Chrome(iOS)${m(/CriOS\/([\d.]+)/)}`
    : m(/Chrome\/([\d.]+)/) ? `Chrome ${m(/Chrome\/([\d.]+)/)}`
    : m(/Version\/([\d.]+).*Safari/) ? `Safari ${m(/Version\/([\d.]+).*Safari/)}` : "不明";
  return { os, browser };
}

export default function Client() {
  const [rows, setRows] = useState<[string, string][]>([]);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const read = () => {
      const ua = navigator.userAgent;
      const { os, browser } = detect(ua);
      const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };
      setRows([
        ["ブラウザ", browser],
        ["OS", os],
        ["画面の解像度", `${screen.width} × ${screen.height}(拡大率 ${window.devicePixelRatio})`],
        ["ブラウザの表示領域", `${window.innerWidth} × ${window.innerHeight}`],
        ["言語", navigator.languages?.join(", ") || navigator.language],
        ["タイムゾーン", Intl.DateTimeFormat().resolvedOptions().timeZone],
        ["CPUのコア数", navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "不明"],
        ["メモリ(目安)", nav.deviceMemory ? `${nav.deviceMemory} GB 以上` : "不明"],
        ["タッチ操作", navigator.maxTouchPoints > 0 ? `対応(${navigator.maxTouchPoints}点)` : "なし"],
        ["ダークモード", matchMedia("(prefers-color-scheme: dark)").matches ? "オン" : "オフ"],
        ["Cookie", navigator.cookieEnabled ? "有効" : "無効"],
        ["回線の目安", nav.connection?.effectiveType ?? "不明"],
        ["ユーザーエージェント", ua],
      ]);
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const copy = async () => { await navigator.clipboard.writeText(rows.map(([k, v]) => `${k}: ${v}`).join("\n")); setCopied(true); };
  return (
    <div className="space-y-4">
      <dl className="divide-y divide-gray-200 rounded-md bg-gray-100 text-sm">
        {rows.map(([k, v]) => <div key={k} className="flex gap-3 px-3 py-2"><dt className="w-36 shrink-0 text-gray-500">{k}</dt><dd className="break-all font-mono">{v}</dd></div>)}
      </dl>
      <button className={btnSub} onClick={copy} disabled={!rows.length}>{copied ? "コピーしました" : "まとめてコピー"}</button>
      <p className="text-xs text-gray-500">問い合わせのときに「使っている環境」を伝えるのに使えます。このツールは、表示した情報をどこにも送りません。</p>
    </div>
  );
}
