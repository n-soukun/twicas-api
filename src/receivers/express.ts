import type { Request, Response } from "express";
import { BaseWebHookReceiver } from "./base";

export { ReceivedEventType } from "./base";
export type {
  ReceivedEventData,
  EventSubEvents,
  WebHookReceiverResult,
} from "./base";

export class TwiCasWebHookReceiver extends BaseWebHookReceiver {
  /**
   * Express のハンドラ。`app.post(path, express.json(), receiver.handleRequest)` のように
   * そのまま渡せるよう、アロー関数で `this` を束縛している。
   *
   * リクエストボディのパースには `express.json()` が必要です。
   */
  handleRequest = (req: Request, res: Response): void => {
    const result = this.receivePayload(req.body);
    res.status(result.status);
    if (result.body === null) {
      res.end();
    } else {
      res.type("text/plain").send(result.body);
    }
  };
}
