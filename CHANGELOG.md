# twicas-api

## 0.3.1

### Patch Changes

- 307804e: `removeWebHook` が API 仕様どおりにリクエストを送るよう修正しました。

  - `user_id` と `events` をリクエストボディではなくクエリパラメータ（`?user_id=...&events[]=livestart&events[]=liveend`）で送るようにしました。これまではボディで送っていたため、WebHook を削除できませんでした。
  - クエリパラメータに配列を渡した場合、キーを `key[]` 形式に変換して送るようにしました。

## 0.3.0

### Minor Changes

- f5624c3: ライブスケジュールに対応し、あわせて不具合とセキュリティ上の問題を修正しました。

  ### 新機能

  - ライブスケジュール取得 API（`getUpcomingLiveSchedules`）を追加しました。
  - WebHook のライブスケジュールイベント（`liveschedulecreate` / `livescheduleupdate` / `livescheduledelete`）を受信できるようにしました。

  ### 破壊的変更

  - `received` イベントの引数を、ペイロードそのものから `{ type, payload }` に変更しました。`type` が `ReceivedEventType.known` のとき `payload` は既知のイベント（`KnownWebHookPayload`）で、さらに `payload.event` で絞り込むと `movie` / `broadcaster`（`livestart` / `liveend`）や `live_schedule` などを参照できます。未知のイベントや、形式が想定と異なるペイロードは `ReceivedEventType.unknown` として届きます。`ReceivedEventType` と関連する型は `twicas-api/express` / `twicas-api/hono` から、ペイロードの型は `twicas-api` からインポートできます。
  - 型 `WebhookPayload` を `WebHookPayload` に名前変更しました。
  - `getSupportingStatus` の引数を `(userId, targetUserId)` に変更しました。これまでは `userId` を `target_user_id` にも渡していたため、常に自分自身に対するサポート状態を取得していました。
  - 空の WebHook 署名で `TwiCasWebHookReceiver` を作成すると `TypeError` を投げるようになりました。空のアクセストークンで `TwiCasClient` を作成した場合もエラーになります。
  - `TwiCasAPIError` の `name` を `"TwicasAPIError"` から `"TwiCasAPIError"` に修正しました。
  - レスポンスの `rowResponse`（誤記）を廃止し、`rawResponse` に名前を変更しました。

  ### セキュリティ

  - パスパラメータ（ユーザー ID・ムービー ID・コメント ID）を URL エンコードするようにしました。`../` などを含む値で、意図しない API エンドポイントにリクエストが送られる問題を修正しています。`.` / `..` / 空文字は `TypeError` になります。
  - WebHook 署名の比較を一定時間比較に変更しました。

  ### 不具合修正

  - Hono 用 WebHook レシーバーが、正しい WebHook に対して 500 を返していた問題を修正しました。不正な JSON を受け取った場合は 400 を返します。
  - Express 用 WebHook レシーバーが 403 のときに `{}` を JSON として返していた問題を修正しました。`req.body` が無い場合は 400 を返します。
  - `handleRequest` を `this` 束縛済みのアロー関数にしました。`app.post(path, receiver.handleRequest)` のように、そのまま渡しても動作します。
  - `received` リスナー内の例外で WebHook が失敗レスポンスになっていた問題を修正しました。例外は新しい `error` イベントで通知されます（同期的に投げられた例外のみ。async リスナーの reject は対象外です）。
  - JSON でないエラーレスポンス（502 の HTML など）でも `TwiCasAPIError` を投げるようにしました。
  - `getLiveThumbnailImage` が失敗時に `TwiCasAPIError` を投げるようにしました。
  - `client.baseUrl` の変更が以降のリクエストに反映されるようにしました。

  ### その他

  - README の WebHook の例を修正しました（`POST` で受ける、Express では `express.json()` を使う）。
  - 依存パッケージを更新しました（zod 4.6 など）。

## 0.2.1

### Patch Changes

- b6efd70: Hono 用 WebHook レシーバーで `c.req.json()` の結果を await していなかったため、ペイロードを正しく受信できない不具合を修正しました。`handleRequest` は非同期関数になりました。
