import { describe, expect, test, vi } from "vitest";
import type { Request, Response } from "express";
import {
  ReceivedEventType,
  TwiCasWebHookReceiver,
} from "../../src/receivers/express";
import { exampleWebhookPayload, SIGNATURE } from "./fixtures";

function createRes() {
  const res = {
    statusCode: 200,
    contentType: undefined as string | undefined,
    sent: undefined as unknown,
    ended: false,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    type(t: string) {
      res.contentType = t;
      return res;
    },
    send(body: unknown) {
      res.sent = body;
      return res;
    },
    end() {
      res.ended = true;
      return res;
    },
  };
  return res;
}

function call(receiver: TwiCasWebHookReceiver, body: unknown) {
  // README と同じく、メソッドを束縛せずに取り出して呼ぶ
  const handler = receiver.handleRequest;
  const res = createRes();
  handler({ body } as Request, res as unknown as Response);
  return res;
}

describe("express TwiCasWebHookReceiver", () => {
  test("正しい WebHook で 204 を返し received を発火する", () => {
    const receiver = new TwiCasWebHookReceiver(SIGNATURE);
    const listener = vi.fn();
    receiver.on("received", listener);

    const res = call(receiver, exampleWebhookPayload);

    expect(res.statusCode).toBe(204);
    expect(res.ended).toBe(true);
    expect(res.sent).toBeUndefined();
    expect(listener).toHaveBeenCalledOnce();
    const data = listener.mock.calls[0]?.[0];
    expect(data.type).toBe(ReceivedEventType.known);
    expect(data.payload.event).toBe("livestart");
    expect(data.payload.movie.id).toBe("189037369");
  });

  test("署名が違う場合は 403 をテキストで返す", () => {
    const receiver = new TwiCasWebHookReceiver(SIGNATURE);
    const res = call(receiver, { ...exampleWebhookPayload, signature: "x" });

    expect(res.statusCode).toBe(403);
    expect(res.contentType).toBe("text/plain");
    expect(res.sent).toBe("Forbidden");
  });

  test("req.body が無い (express.json() 未設定など) 場合は 400", () => {
    const receiver = new TwiCasWebHookReceiver(SIGNATURE);
    const res = call(receiver, undefined);

    expect(res.statusCode).toBe(400);
    expect(res.sent).toBe("Bad Request");
  });
});
