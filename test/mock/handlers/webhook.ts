import { http, HttpResponse } from "msw";
import type {
  GetWebHookListResponse,
  RegisterWebHookResponse,
  RemoveWebHookResponse,
} from "../../../src/api/webHook";

const exampleGetWebHookListResponse = {
  all_count: 2,
  webhooks: [
    { user_id: "7134775954", event: "livestart" },
    { user_id: "7134775954", event: "liveend" },
  ],
};

const exampleRegisterWebHookResponse = {
  user_id: "7134775954",
  added_events: ["livestart", "liveend"],
};

export const webhookHandlers = [
  http.get<never, never, GetWebHookListResponse>("*/webhooks", () => {
    return HttpResponse.json(exampleGetWebHookListResponse);
  }),

  http.post<never, never, RegisterWebHookResponse>("*/webhooks", () => {
    return HttpResponse.json(exampleRegisterWebHookResponse);
  }),

  http.delete<never, never, RemoveWebHookResponse>(
    "*/webhooks",
    ({ request }) => {
      const url = new URL(request.url);
      const userId = url.searchParams.get("user_id");
      const events = url.searchParams.getAll("events[]");
      if (!userId || events.length === 0) {
        return HttpResponse.json(
          { error: { code: 400, message: "Bad Request" } },
          { status: 400 },
        );
      }
      return HttpResponse.json({
        user_id: userId,
        deleted_events: events,
      });
    },
  ),
];
