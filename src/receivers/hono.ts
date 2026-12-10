import type { Context } from "hono";
import { BaseWebHookReceiver } from "./base";

export { ReceivedEventType } from "./base";
export type {
  ReceivedEventData,
  EventSubEvents,
  WebHookReceiverResult,
} from "./base";

export class TwiCasWebHookReceiver extends BaseWebHookReceiver {
  /**
   * Hono のハンドラ。`app.post(path, receiver.handleRequest)` のように
   * そのまま渡せるよう、アロー関数で `this` を束縛している。
   */
  handleRequest = async (c: Context) => {
    let data: unknown;
    try {
      data = await c.req.json();
    } catch {
      data = undefined;
    }
    const result = this.receivePayload(data);
    if (result.body === null) {
      return c.body(null, result.status);
    }
    return c.text(result.body, result.status);
  };
}
