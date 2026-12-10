import { Emitter } from "strict-event-emitter";

import {
  KnownWebHookPayload,
  UnknownWebHookPayload,
  knownWebHookPayloadSchema,
  webHookPayloadSchema,
} from "../common/schema";
import { timingSafeEqualString } from "../utils";

export enum ReceivedEventType {
  known = "known",
  unknown = "unknown",
}

export type ReceivedEventData =
  | {
      type: ReceivedEventType.known;
      payload: KnownWebHookPayload;
    }
  | {
      type: ReceivedEventType.unknown;
      payload: UnknownWebHookPayload;
    };

export type EventSubEvents = {
  received: [data: ReceivedEventData];
  error: [error: unknown];
};

export type WebHookReceiverResult =
  | { status: 204; body: null }
  | { status: 400 | 403; body: string };

export class BaseWebHookReceiver extends Emitter<EventSubEvents> {
  private readonly _signature: string;

  constructor(signature: string) {
    super();
    if (typeof signature !== "string" || signature === "") {
      throw new TypeError("WebHook signature must be a non-empty string");
    }
    this._signature = signature;
  }

  protected receivePayload(payload: unknown): WebHookReceiverResult {
    if (typeof payload !== "object" || payload === null) {
      return { status: 400, body: "Bad Request" };
    }
    const parsed = webHookPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return { status: 403, body: "Forbidden" };
    }
    if (!timingSafeEqualString(parsed.data.signature, this._signature)) {
      return { status: 403, body: "Forbidden" };
    }

    try {
      const knownPayload = knownWebHookPayloadSchema.safeParse(parsed.data);
      if (knownPayload.success) {
        this.emit("received", {
          type: ReceivedEventType.known,
          payload: knownPayload.data,
        });
      } else {
        this.emit("received", {
          type: ReceivedEventType.unknown,
          payload: parsed.data,
        });
      }
    } catch (error) {
      if (this.listenerCount("error") > 0) {
        this.emit("error", error);
      } else {
        console.error(error);
      }
    }
    return { status: 204, body: null };
  }
}
