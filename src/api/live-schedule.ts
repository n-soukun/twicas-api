import z from "zod";
import { liveScheduleSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { encodePathSegment, setSearchParams } from "../utils";

// ---- Get Upcoming Live Schedules ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-upcoming-live-schedules //
// ------------------------------------------------------------- //

const getUpcomingLiveSchedulesParamsSchema = z.object({
  in_days: z.number().min(0).max(90).default(30).optional(),
});
export type GetUpcomingLiveSchedulesParams = z.infer<
  typeof getUpcomingLiveSchedulesParamsSchema
>;

const getUpcomingLiveSchedulesResponseSchema = z.looseObject({
  live_schedules: z.array(liveScheduleSchema),
});
export type GetUpcomingLiveSchedulesResponse = z.infer<
  typeof getUpcomingLiveSchedulesResponseSchema
>;

export async function getUpcomingLiveSchedules(
  userId: string,
  params: GetUpcomingLiveSchedulesParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetUpcomingLiveSchedulesResponse>> {
  const parsedParams = getUpcomingLiveSchedulesParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(
      `${option.baseUrl}/users/${encodePathSegment(userId)}/upcoming_live_schedules`,
    ),
    parsedParams,
  );
  const res = await fetch(url.toString(), {
    headers: option.headers,
  });
  return formatResponse<GetUpcomingLiveSchedulesResponse>(
    res,
    getUpcomingLiveSchedulesResponseSchema,
  );
}
