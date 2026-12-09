# twicas-api

## 0.2.1

### Patch Changes

- b6efd70: Hono 用 WebHook レシーバーで `c.req.json()` の結果を await していなかったため、ペイロードを正しく受信できない不具合を修正しました。`handleRequest` は非同期関数になりました。
