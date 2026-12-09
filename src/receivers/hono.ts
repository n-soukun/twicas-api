import { Context } from "hono";
import { StatusCode } from "hono/utils/http-status";
import { BaseWebHookReceiver } from "./base";

export class TwiCasWebHookReceiver extends BaseWebHookReceiver {
  async handleRequest(c: Context) {
    const data = await c.req.json();
    const response = this.receivePayload(data);
    c.status(response.status as StatusCode);
    return c.body(response.body || "");
  }
}
