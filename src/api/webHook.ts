import z from "zod";
import { webHookSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { setSearchParams } from "../utils";

// ---- Get WebHook List ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-webhook-list //
// -------------------------------------------------- //

const getWebHookListParamsSchema = z.object({
  limit: z.number().min(1).max(50).optional(),
  offset: z.number().min(0).optional(),
  user_id: z.string().optional(),
});
export type GetWebHookListParams = z.infer<typeof getWebHookListParamsSchema>;

const getWebHookListResponseSchema = z.looseObject({
  all_count: z.number(),
  webhooks: z.array(webHookSchema),
});
export type GetWebHookListResponse = z.infer<
  typeof getWebHookListResponseSchema
>;

export async function getWebHookList(
  params: GetWebHookListParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetWebHookListResponse>> {
  const parsedParams = getWebHookListParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/webhooks`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetWebHookListResponse>(
    res,
    getWebHookListResponseSchema,
  );
}

// ---- Register WebHook ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#register-webhook //
// -------------------------------------------------- //

const registerWebHookParamsSchema = z.object({
  user_id: z.string(),
  events: z.array(z.string()),
});
export type RegisterWebHookParams = z.infer<typeof registerWebHookParamsSchema>;

const registerWebHookResponseSchema = z.looseObject({
  user_id: z.string(),
  added_events: z.array(z.string()),
});
export type RegisterWebHookResponse = z.infer<
  typeof registerWebHookResponseSchema
>;

export async function registerWebHook(
  params: RegisterWebHookParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<RegisterWebHookResponse>> {
  const parsedParams = registerWebHookParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/webhooks`, {
    method: "POST",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<RegisterWebHookResponse>(
    res,
    registerWebHookResponseSchema,
  );
}

// ---- Remove WebHook ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#remove-webhook //
// ------------------------------------------------ //

const removeWebHookParamsSchema = z.object({
  user_id: z.string(),
  events: z.array(z.string()),
});
export type RemoveWebHookParams = z.infer<typeof removeWebHookParamsSchema>;

const removeWebHookResponseSchema = z.looseObject({
  user_id: z.string(),
  deleted_events: z.array(z.string()),
});
export type RemoveWebHookResponse = z.infer<typeof removeWebHookResponseSchema>;

export async function removeWebHook(
  params: RemoveWebHookParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<RemoveWebHookResponse>> {
  const parsedParams = removeWebHookParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/webhooks`, {
    method: "DELETE",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<RemoveWebHookResponse>(
    res,
    removeWebHookResponseSchema,
  );
}
