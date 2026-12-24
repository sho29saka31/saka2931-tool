# tool

登録不要・無料で使えるシンプルなWebツール集(文字数カウント、文字種変換、テキスト差分比較、行の整理、JSON整形、エンコード変換、カラー変換、正規表現チェッカー、UNIX時間変換、ハッシュ計算、進数変換、パスワード生成、QRコード作成、ランダム抽選、UUID生成、単位変換、割合・税計算、日付計算、和暦・年齢計算、割り勘計算、ポモドーロタイマー)。ツールの一覧は `app/tools.ts`。

- 公開URL: https://tool.saka2931.jp
- 構成: TypeScript / Next.js (App Router) / [vinext](https://github.com/cloudflare/vinext) / Tailwind CSS / Cloudflare Workers

## 開発

```bash
npm install
npm run dev     # 開発サーバー
npm run build   # 本番ビルド
npm run start   # ビルド結果をローカルでプレビュー
npm run deploy  # Cloudflare Workers へデプロイ
```

データはすべてブラウザ内で処理され、サーバーには送信されません。

## 環境変数

| 変数 | 説明 |
|---|---|
| `NEXT_PUBLIC_GTM_CONTAINER_ID` | Google Tag Manager のコンテナID(例: `GTM-XXXXXXX`)。未設定なら GTM も Cookie 同意バナーも無効。 |

本番の値は、リポジトリに含めた `.env.production` に入っています(saka2931.jp・auth・status と共有する GTM コンテナ `GTM-PWTSL5MF`)。`NEXT_PUBLIC_` の値は**ビルド時に埋め込まれる**ため、変えたら再ビルド・再デプロイが必要です。手元で上書きするときは `.env.production.local` を使います(`.env.local` などに空の `NEXT_PUBLIC_GTM_CONTAINER_ID=` があると、そちらが優先されて GTM が無効になります)。GTM は Consent Mode v2 に対応し、同意(`.saka2931.jp` 共通の Cookie)を得てから読み込みます。

## SEO

`app/lib/seo.ts` でページごとの title / description / canonical / OGP / Twitter カード / 構造化データ(JSON-LD)を生成します。`robots.txt`・`sitemap.xml`・アイコン・OGP 画像は `app/` 配下のファイルから自動生成されます。

## デプロイ(Cloudflare Workers)

公開先は独自ドメイン `tool.saka2931.jp` のみです。`cloudflare.config.ts` で `workersDev: false`・`previewUrls: false` を指定しており、`*.workers.dev` の URL もプレビュー URL も作られません(Pages も使いません)。

```bash
npx cf auth login # 初回のみ(ブラウザで Cloudflare にログイン)
npm run deploy    # ビルドして本番へデプロイ
```

前提: `saka2931.jp` が同じ Cloudflare アカウントのゾーンとして管理されていること(独自ドメインの DNS レコードと証明書は自動で作成されます)。

## 緊急メンテナンス

`worker.ts` が機能フラグを読み、有効なあいだは全ページをメンテナンス画面(HTTP 503、`Retry-After: 600`)にします。フラグは、まず Workers KV(`FLAGS` の `maintenance:tool`。管理画面が切り替えのたびに書き写す)から読み、キーが無いときだけ saka2931.jp の公開 API(`/api/maintenance/tool`、1.5秒でタイムアウト)から取得します。結果は同じ実行環境で1分使い回し、KV 側の読み取りも最大1分キャッシュされるため、切り替えの反映は最大およそ2分遅れます。`robots.txt`・`sitemap.xml`・`/_next/`・`favicon.ico` は止めません。取得に失敗したときは止めません。

Worker のシークレット `MAINTENANCE_VIEWER_CODE`(任意)を設定すると、`?viewer=<合言葉>` を付けて開いたブラウザ(Cookie `maint-viewer`)だけは、メンテナンス中も通常どおり表示できます。
