"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

function b64url(s: string) {
  const b = s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=");
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
}
const TIME_KEYS: Record<string, string> = { exp: "有効期限", iat: "発行日時", nbf: "有効になる日時", auth_time: "認証日時" };
const fmt = (sec: number) => new Date(sec * 1000).toLocaleString("ja-JP");

export default function Client() {
  const [token, setToken] = useState("");
  let header: unknown = null, payload: Record<string, unknown> | null = null, error = "";
  const t = token.trim();
  if (t) {
    const parts = t.split(".");
    try {
      if (parts.length < 2) throw new Error();
      header = JSON.parse(b64url(parts[0]));
      payload = JSON.parse(b64url(parts[1]));
    } catch { error = "JWT として読めませんでした(「ヘッダー.ペイロード.署名」の形か確かめてください)"; }
  }
  const now = Date.now() / 1000;
  const times = payload ? Object.keys(TIME_KEYS).filter((k) => typeof payload![k] === "number") : [];
  return (
    <div className="space-y-4">
      <textarea className={`${input} h-28 font-mono text-xs`} value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJhbGciOi... を貼り付け" spellCheck={false} />
      <p className="text-xs text-gray-500">中身を読むだけで、署名が正しいかは確かめません。トークンはどこにも送られません。</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {payload && (
        <>
          {times.length > 0 && (
            <dl className="space-y-1 rounded-md bg-gray-100 p-3 text-sm">
              {times.map((k) => {
                const v = payload![k] as number;
                return (
                  <div key={k}>
                    <dt className="inline text-gray-500">{TIME_KEYS[k]}({k}): </dt>
                    <dd className="inline">{fmt(v)}{k === "exp" && (v < now ? <b className="ml-2 text-red-600">期限切れ</b> : <b className="ml-2 text-green-700">有効期限内</b>)}</dd>
                  </div>
                );
              })}
            </dl>
          )}
          <div>
            <h2 className="text-sm font-semibold">ヘッダー</h2>
            <pre className="mt-1 overflow-auto rounded-md bg-gray-100 p-3 text-xs">{JSON.stringify(header, null, 2)}</pre>
          </div>
          <div>
            <h2 className="text-sm font-semibold">ペイロード</h2>
            <pre className="mt-1 overflow-auto rounded-md bg-gray-100 p-3 text-xs">{JSON.stringify(payload, null, 2)}</pre>
          </div>
        </>
      )}
    </div>
  );
}
