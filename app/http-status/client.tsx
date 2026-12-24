"use client";
import { useState } from "react";
import { input } from "../components/ToolShell";

const CODES: [number, string, string][] = [
  [100, "Continue", "続きを送ってよい"],
  [101, "Switching Protocols", "WebSocket などへ通信方式を切り替える"],
  [103, "Early Hints", "本番の応答の前に、先に読み込むべきファイルを知らせる"],
  [200, "OK", "成功"],
  [201, "Created", "成功して、新しいデータが作られた"],
  [202, "Accepted", "受け付けたが、処理はまだ終わっていない"],
  [204, "No Content", "成功したが、返す中身はない"],
  [206, "Partial Content", "ファイルの一部だけを返した(動画の途中再生など)"],
  [301, "Moved Permanently", "恒久的に別のURLへ移った(検索エンジンも新URLに引き継ぐ)"],
  [302, "Found", "一時的に別のURLへ移動している"],
  [303, "See Other", "結果は別のURLを GET で見る(フォーム送信の後など)"],
  [304, "Not Modified", "前に取得したものから変わっていない(キャッシュを使う)"],
  [307, "Temporary Redirect", "一時的な移動。送信方法(POST など)はそのまま"],
  [308, "Permanent Redirect", "恒久的な移動。送信方法(POST など)はそのまま"],
  [400, "Bad Request", "リクエストの形が正しくない"],
  [401, "Unauthorized", "ログイン(認証)が必要、または認証情報が正しくない"],
  [403, "Forbidden", "認証はされたが、この操作をする権限がない"],
  [404, "Not Found", "そのURLのページやデータが見つからない"],
  [405, "Method Not Allowed", "そのURLでは、この送信方法(GET/POST など)は使えない"],
  [406, "Not Acceptable", "求められた形式では返せない"],
  [408, "Request Timeout", "リクエストが届くのに時間がかかりすぎた"],
  [409, "Conflict", "今のデータの状態とぶつかる(同時に編集したなど)"],
  [410, "Gone", "以前はあったが、もう削除されて戻らない"],
  [411, "Length Required", "データの長さ(Content-Length)を付けてほしい"],
  [413, "Content Too Large", "送ったデータが大きすぎる"],
  [414, "URI Too Long", "URLが長すぎる"],
  [415, "Unsupported Media Type", "送ったデータの形式に対応していない"],
  [418, "I'm a teapot", "ジョークとして定められたコード(私はティーポット)"],
  [422, "Unprocessable Content", "形は正しいが、中身の値に問題がある(入力チェックのエラーなど)"],
  [425, "Too Early", "早すぎる(再送されると危ないため処理しない)"],
  [428, "Precondition Required", "上書き事故を防ぐための条件を付けてほしい"],
  [429, "Too Many Requests", "短い時間にリクエストしすぎ(少し待つ)"],
  [431, "Request Header Fields Too Large", "ヘッダー(Cookie など)が大きすぎる"],
  [451, "Unavailable For Legal Reasons", "法的な理由で表示できない"],
  [500, "Internal Server Error", "サーバー側で予期しないエラーが起きた"],
  [501, "Not Implemented", "サーバーがその機能に対応していない"],
  [502, "Bad Gateway", "中継しているサーバーが、奥のサーバーから正しい応答を受け取れなかった"],
  [503, "Service Unavailable", "混雑やメンテナンスで、一時的に使えない"],
  [504, "Gateway Timeout", "中継しているサーバーが、奥のサーバーの応答を待ちきれなかった"],
  [505, "HTTP Version Not Supported", "そのHTTPのバージョンに対応していない"],
];
const GROUPS: Record<string, [string, string]> = {
  "1": ["1xx 情報", "text-gray-600"], "2": ["2xx 成功", "text-green-700"], "3": ["3xx リダイレクト", "text-blue-700"],
  "4": ["4xx 利用者側のエラー", "text-amber-700"], "5": ["5xx サーバー側のエラー", "text-red-700"],
};

export default function Client() {
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase();
  const hits = CODES.filter(([c, en, ja]) => !k || String(c).startsWith(k) || en.toLowerCase().includes(k) || ja.includes(k));
  return (
    <div className="space-y-4">
      <input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="番号か言葉で探す(例: 404、権限、redirect)" />
      {Object.entries(GROUPS).map(([g, [name, color]]) => {
        const list = hits.filter(([c]) => String(c)[0] === g);
        if (!list.length) return null;
        return (
          <section key={g}>
            <h2 className={`border-b border-gray-900 pb-1 text-sm font-bold ${color}`}>{name}</h2>
            <dl>
              {list.map(([c, en, ja]) => (
                <div key={c} className="flex gap-3 border-b border-gray-200 py-2 text-sm">
                  <dt className={`w-10 shrink-0 font-mono font-bold ${color}`}>{c}</dt>
                  <dd><span className="font-mono text-gray-900">{en}</span><span className="mt-0.5 block text-gray-600">{ja}</span></dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
      {!hits.length && <p className="text-sm text-gray-500">見つかりませんでした</p>}
    </div>
  );
}
