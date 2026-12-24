"use client";
import { useState } from "react";
import { btnSub, input } from "../components/ToolShell";

const safe = (f: (s: string) => string, s: string) => { try { return f(s); } catch { return s; } };
// 広告の計測などで付く、消しても普通は困らないパラメータ
const TRACKING = /^(utm_\w+|fbclid|gclid|yclid|msclkid|mc_cid|mc_eid|_ga|igshid|si)$/i;

export default function Client() {
  const [raw, setRaw] = useState("https://example.com/search?q=%E3%83%84%E3%83%BC%E3%83%AB&page=2&utm_source=newsletter#result");
  const [copied, setCopied] = useState("");
  let url: URL | null = null;
  try { url = new URL(raw.trim()); } catch { url = null; }
  const params = url ? [...url.searchParams.entries()] : [];
  let clean = "";
  if (url) {
    const u = new URL(url.toString());
    [...u.searchParams.keys()].filter((k) => TRACKING.test(k)).forEach((k) => u.searchParams.delete(k));
    clean = u.toString();
  }
  const copy = async (k: string, v: string) => { await navigator.clipboard.writeText(v); setCopied(k); };
  const rows: [string, string][] = url ? [["プロトコル", url.protocol], ["ホスト", url.hostname], ["ポート", url.port || "(既定)"], ["パス", safe(decodeURI, url.pathname)], ["ハッシュ", safe(decodeURIComponent, url.hash)]] : [];
  return (
    <div className="space-y-4">
      <textarea className={`${input} h-24 font-mono text-sm`} value={raw} onChange={(e) => { setRaw(e.target.value); setCopied(""); }} placeholder="https://..." spellCheck={false} />
      {raw.trim() && !url && <p className="text-sm text-red-600">URL として読めませんでした(https:// から入力してください)</p>}
      {url && (
        <>
          <dl className="divide-y divide-gray-200 rounded-md bg-gray-100 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-3 px-3 py-2"><dt className="w-24 shrink-0 text-gray-500">{k}</dt><dd className="break-all font-mono">{v || "-"}</dd></div>
            ))}
          </dl>
          <div>
            <h2 className="text-sm font-semibold">クエリパラメータ({params.length}個)</h2>
            {params.length > 0 ? (
              <table className="mt-1 w-full text-left text-sm">
                <thead><tr className="border-b border-gray-300 text-xs text-gray-500"><th className="py-1 pr-3 font-normal">名前</th><th className="py-1 font-normal">値(デコード済み)</th></tr></thead>
                <tbody>
                  {params.map(([k, v], i) => (
                    <tr key={i} className="border-b border-gray-200 align-top">
                      <td className="py-1 pr-3 font-mono">{k}{TRACKING.test(k) && <span className="ml-1 text-xs text-amber-700">計測用</span>}</td>
                      <td className="break-all py-1 font-mono">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="mt-1 text-sm text-gray-500">ありません</p>}
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold">計測用パラメータを消したURL</h2>
            <div className="flex gap-2">
              <input readOnly className={`${input} bg-gray-50 font-mono text-sm`} value={clean} />
              <button className={btnSub} onClick={() => copy("clean", clean)}>{copied === "clean" ? "コピー済み" : "コピー"}</button>
            </div>
            <p className="text-xs text-gray-500">utm_〜 や fbclid など、広告の計測に使うものだけを消します。</p>
          </div>
        </>
      )}
    </div>
  );
}
