---
"twicas-api": patch
---

`removeWebHook` が API 仕様どおりにリクエストを送るよう修正しました。

- `user_id` と `events` をリクエストボディではなくクエリパラメータ（`?user_id=...&events[]=livestart&events[]=liveend`）で送るようにしました。これまではボディで送っていたため、WebHook を削除できませんでした。
- クエリパラメータに配列を渡した場合、キーを `key[]` 形式に変換して送るようにしました。
