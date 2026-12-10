import z from "zod";
import { giftSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { setSearchParams } from "../utils";

// ---- Get Gifts ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-gifts //
// ------------------------------------------- //

const getGiftsParamsSchema = z.object({
  slice_id: z.number().min(-1).optional(),
});
export type GetGiftsParams = z.infer<typeof getGiftsParamsSchema>;

const getGiftsResponseSchema = z.looseObject({
  slice_id: z.number(),
  gifts: z.array(giftSchema),
});
export type GetGiftsResponse = z.infer<typeof getGiftsResponseSchema>;

export async function getGifts(
  params: GetGiftsParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetGiftsResponse>> {
  const parsedParams = getGiftsParamsSchema.parse(params);
  const url = setSearchParams(new URL(`${option.baseUrl}/gifts`), parsedParams);
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetGiftsResponse>(res, getGiftsResponseSchema);
}
