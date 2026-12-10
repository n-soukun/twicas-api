import { describe, expect, test, vi } from "vitest";
import { Hono } from "hono";
import {
  ReceivedEventType,
  TwiCasWebHookReceiver,
} from "../../src/receivers/hono";
import { exampleWebhookPayload, SIGNATURE } from "./fixtures";

function setup() {
  const receiver = new TwiCasWebHookReceiver(SIGNATURE);
  const app = new Hono();
  // README と同じく、メソッドを束縛せずにそのまま渡す
  app.post("/webhook", receiver.handleRequest);
  const post = (body: string) =>
    app.request("/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
  return { receiver, post };
}

describe("hono TwiCasWebHookReceiver", () => {
  test("正しい WebHook で 204 を返し received を発火する", async () => {
    const { receiver, post } = setup();
    const listener = vi.fn();
    receiver.on("received", listener);

    const res = await post(JSON.stringify(exampleWebhookPayload));

    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect(listener).toHaveBeenCalledOnce();
    const data = listener.mock.calls[0]?.[0];
    expect(data.type).toBe(ReceivedEventType.known);
    expect(data.payload.event).toBe("livestart");
    expect(data.payload.movie.id).toBe("189037369");
  });

  test("未知のイベントは type: unknown で received を発火する", async () => {
    const { receiver, post } = setup();
    const listener = vi.fn();
    receiver.on("received", listener);

    const res = await post(
      JSON.stringify({ event: "someevent", signature: SIGNATURE }),
    );

    expect(res.status).toBe(204);
    expect(listener).toHaveBeenCalledOnce();
    const data = listener.mock.calls[0]?.[0];
    expect(data.type).toBe(ReceivedEventType.unknown);
    expect(data.payload.event).toBe("someevent");
  });

  test("署名が違う場合は 403 で、イベントは発火しない", async () => {
    const { receiver, post } = setup();
    const listener = vi.fn();
    receiver.on("received", listener);

    const res = await post(
      JSON.stringify({ ...exampleWebhookPayload, signature: "wrong" })
    );

    expect(res.status).toBe(403);
    expect(listener).not.toHaveBeenCalled();
  });

  test("スキーマに合わないペイロードは 403", async () => {
    const { post } = setup();
    const res = await post(JSON.stringify({ signature: SIGNATURE }));
    expect(res.status).toBe(403);
  });

  test("不正な JSON / 空ボディは 400", async () => {
    const { post } = setup();
    expect((await post("not json")).status).toBe(400);
    expect((await post("")).status).toBe(400);
    expect((await post("null")).status).toBe(400);
  });

  test("リスナーが例外を投げても 204 を返し、error イベントで通知する", async () => {
    const { receiver, post } = setup();
    const boom = new Error("boom");
    receiver.on("received", () => {
      throw boom;
    });
    const onError = vi.fn();
    receiver.on("error", onError);

    const res = await post(JSON.stringify(exampleWebhookPayload));

    expect(res.status).toBe(204);
    expect(onError).toHaveBeenCalledWith(boom);
  });

  test("空の署名ではインスタンスを作れない", () => {
    expect(() => new TwiCasWebHookReceiver("")).toThrow(TypeError);
  });
});
