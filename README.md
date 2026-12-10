# twicas-api

TwiCas API v2 向けの軽量 TypeScript クライアントです。

## インストール

```sh
pnpm add twicas-api
```

## 使い方

### クライアントの作成

アクセストークンまたは、クライアントIDとクライアントシークレットを使ってクライアントを作成します。

#### アクセストークンを使う場合

```ts
const client = new TwiCasClient({
  accessToken: process.env.TWITCASTING_ACCESS_TOKEN!,
});
```

#### クライアントIDとクライアントシークレットを使う場合

```ts
const client = new TwiCasClient({
  clientId: "YOUR_CLIENT_ID",
  clientSecret: "YOUR_CLIENT_SECRET",
});
```

> [!WARNING]
> クライアントシークレットやアクセストークンは秘密情報です。ブラウザなど利用者の手元で動くコードには含めず、サーバー側でのみ使用してください。

### リクエストを送る

作成した`TwiCasClient`インスタンスのメソッドを使ってリクエストを送信できます。

#### 例：ライブ配信を検索

```ts
const result = await client.searchLiveMovies({
  limit: 10,
  type: "word",
  context: "雑談",
  lang: "ja",
});
```

### レスポンスを処理する

`TwiCasClient`インスタンスのメソッドは以下の振る舞いをします。

- リクエストが成功した場合: `TwiCasAPIEndpointFnReturn`型を返します。
- リクエストが失敗した場合： `TwiCasAPIError`をスローします。

`TwiCasAPIEndpointFnReturn` は `data`（パース済みのレスポンス）、`rawResponse`（fetch の `Response`）、`rateLimit` を持ちます。

#### 例：ライブのテロップを設定する

```ts
try {
  const result = await client.setCurrentLiveSubtitle({
    subtitle: "テスト",
  });

  const movieId = result.data.movie_id;
} catch (error) {
  if (error instanceof TwiCasAPIError) {
    console.error(`エラーコード：${error.code}, メッセージ：${error.message}`);
  }
  throw error;
}
```

### WebHookを受け取る

WebHook は `POST` で送信されます。署名（`signature`）が一致しないリクエストは `403`、JSON として読めないリクエストは `400` を返します。

`received` リスナーには `{ type, payload }` が渡されます。`type` が `ReceivedEventType.known` のときは、`payload.event` で絞り込むとイベントごとのフィールドを型安全に参照できます。未知のイベントや、形式が想定と異なるペイロードは `ReceivedEventType.unknown` として届きます（`payload` には `event` と `signature` のみが保証されます）。

```ts
import { ReceivedEventType } from "twicas-api/express"; // hono の場合は "twicas-api/hono"

receiver.on("received", (data) => {
  if (data.type !== ReceivedEventType.known) {
    console.log("未対応のイベント", data.payload.event);
    return;
  }
  const { payload } = data;
  switch (payload.event) {
    case "livestart":
    case "liveend":
      console.log(payload.event, payload.movie.title, payload.broadcaster.name);
      break;
    case "liveschedulecreate":
    case "livescheduleupdate":
      console.log(payload.event, payload.live_schedule.title);
      break;
    case "livescheduledelete":
      console.log(payload.event, payload.live_schedule_id);
      break;
  }
});
```

`received` リスナー内で例外が発生しても、WebHook の受信には成功しているため `204` を返します。同期的に投げられた例外は `error` イベントで受け取れます（リスナーが無い場合は `console.error` に出力されます）。async リスナーの reject は捕捉されないため、リスナー内で `try/catch` してください。

```ts
receiver.on("error", (error) => {
  console.error("WebHook の処理に失敗しました", error);
});
```

#### express

```ts
import express from "express";
import { TwiCasWebHookReceiver } from "twicas-api/express";

const app = express();
const port = 3000;

const signature = process.env.TWITCASTING_WEBHOOK_SIGNATURE!;
const receiver = new TwiCasWebHookReceiver(signature);
receiver.on("received", (data) => {
  console.log(data);
});

// リクエストボディのパースに express.json() が必要です
app.post("/webhook", express.json(), receiver.handleRequest);

app.listen(port, () => {
  console.log(`WebHook Receiver running on http://localhost:${port}/webhook`);
});
```

#### hono

```ts
import { Hono } from "hono";
import { TwiCasWebHookReceiver } from "twicas-api/hono";

const app = new Hono();

const signature = process.env.TWITCASTING_WEBHOOK_SIGNATURE!;
const receiver = new TwiCasWebHookReceiver(signature);
receiver.on("received", (data) => {
  console.log(data);
});

app.post("/webhook", receiver.handleRequest);

export default app;
```

## ライセンス

このプロジェクトは `MIT` ライセンスの下で公開されています。詳細は `LICENSE` を参照してください。

## その他

詳細な API リファレンスは [TwitCasting API v2 の公式ドキュメント](https://apiv2-doc.twitcasting.tv/)を参照してください。
