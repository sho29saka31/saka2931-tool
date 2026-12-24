"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
function parseIp(s: string): number | null {
  const p = s.trim().split(".");
  if (p.length !== 4 || !p.every((x) => /^\d{1,3}$/.test(x) && +x <= 255)) return null;
  return p.reduce((a, x) => a * 256 + Number(x), 0);
}
/** "255.255.255.0" か "24" をプレフィックス長にする */
function parsePrefix(s: string): number | null {
  const t = s.trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(t) && +t <= 32) return +t;
  const m = parseIp(t);
  if (m === null) return null;
  const bits = m.toString(2).padStart(32, "0");
  return /^1*0*$/.test(bits) ? bits.indexOf("0") === -1 ? 32 : bits.indexOf("0") : null;
}
function kind(ip: number) {
  const [a, b] = [ip >>> 24, (ip >>> 16) & 255];
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "プライベート(社内・家庭内用)";
  if (a === 127) return "ループバック(自分自身)";
  if (a === 169 && b === 254) return "リンクローカル(自動割り当て)";
  if (a === 100 && b >= 64 && b <= 127) return "CGNAT(通信事業者用の共有アドレス)";
  if (a >= 224 && a <= 239) return "マルチキャスト";
  if (a >= 240) return "予約済み";
  return "グローバル(インターネット上)";
}

export default function Client() {
  const [ip, setIp] = useState("192.168.1.10");
  const [mask, setMask] = useState("24");
  const n = parseIp(ip), p = parsePrefix(mask);
  let rows: [string, string][] = [];
  if (n !== null && p !== null) {
    const m = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
    const net = (n & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0;
    const total = 2 ** (32 - p);
    const hosts = p >= 31 ? total : total - 2;
    rows = [
      ["ネットワーク", `${toIp(net)}/${p}`],
      ["サブネットマスク", toIp(m)],
      ["ワイルドカード", toIp(~m >>> 0)],
      ["ブロードキャスト", p >= 31 ? "なし" : toIp(bc)],
      ["使えるホスト", p >= 31 ? `${toIp(net)} 〜 ${toIp(bc)}` : `${toIp(net + 1)} 〜 ${toIp(bc - 1)}`],
      ["ホスト数", `${hosts.toLocaleString()} 台(アドレス全体 ${total.toLocaleString()} 個)`],
      ["アドレスの種類", kind(n)],
      ["2進数", n.toString(2).padStart(32, "0").replace(/(.{8})(?!$)/g, "$1.")],
    ];
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 font-mono">
        <input className={`${input} w-48`} value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.10" spellCheck={false} />
        <span className="text-gray-400">/</span>
        <input className={`${input} w-40`} value={mask} onChange={(e) => setMask(e.target.value)} placeholder="24 か 255.255.255.0" spellCheck={false} list="prefixes" />
        <datalist id="prefixes">{[8, 16, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32].map((x) => <option key={x} value={x} />)}</datalist>
      </div>
      {n === null && <p className="text-sm text-red-600">IPv4 アドレス(例: 192.168.1.10)を入力してください</p>}
      {n !== null && p === null && <p className="text-sm text-red-600">プレフィックス長(0〜32)か、サブネットマスク(例: 255.255.255.0)を入力してください</p>}
      {rows.length > 0 && (
        <dl className="divide-y divide-gray-200 rounded-md bg-gray-100 text-sm">
          {rows.map(([k, v]) => <div key={k} className="flex gap-3 px-3 py-2"><dt className="w-32 shrink-0 text-gray-500">{k}</dt><dd className="break-all font-mono">{v}</dd></div>)}
        </dl>
      )}
    </div>
  );
}
