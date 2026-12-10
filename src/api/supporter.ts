import z from "zod";
import { userSchema, supporterUserSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { encodePathSegment, setSearchParams } from "../utils";

// ---- Get Supporting Status ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-supporting-status //
// ------------------------------------------------------- //

const getSupportingStatusParamsSchema = z.object({
  target_user_id: z.string(),
});
export type GetSupportingStatusParams = z.infer<
  typeof getSupportingStatusParamsSchema
>;

const getSupportingStatusResponseSchema = z.looseObject({
  is_supporting: z.boolean(),
  supported: z.number(),
  target_user: userSchema,
});
export type GetSupportingStatusResponse = z.infer<
  typeof getSupportingStatusResponseSchema
>;

export async function getSupportingStatus(
  userId: string,
  params: GetSupportingStatusParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetSupportingStatusResponse>> {
  const parsedParams = getSupportingStatusParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(
      `${option.baseUrl}/users/${encodePathSegment(userId)}/supporting_status`,
    ),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetSupportingStatusResponse>(
    res,
    getSupportingStatusResponseSchema,
  );
}

// ---- Support User ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#support-user //
// ---------------------------------------------- //

const supportUserParamsSchema = z.object({
  target_user_ids: z.array(z.string()).min(1).max(20),
});
export type SupportUserParams = z.infer<typeof supportUserParamsSchema>;

const supportUserResponseSchema = z.looseObject({
  added_count: z.number(),
});
export type SupportUserResponse = z.infer<typeof supportUserResponseSchema>;

export async function supportUser(
  params: SupportUserParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<SupportUserResponse>> {
  const parsedParams = supportUserParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/support`, {
    method: "PUT",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<SupportUserResponse>(res, supportUserResponseSchema);
}

// ---- Unsupport User ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#unsupport-user //
// ------------------------------------------------ //

const unsupportUserParamsSchema = z.object({
  target_user_ids: z.array(z.string()).min(1).max(20),
});
export type UnsupportUserParams = z.infer<typeof unsupportUserParamsSchema>;

const unsupportUserResponseSchema = z.looseObject({
  removed_count: z.number(),
});
export type UnsupportUserResponse = z.infer<typeof unsupportUserResponseSchema>;

export async function unsupportUser(
  params: UnsupportUserParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<UnsupportUserResponse>> {
  const parsedParams = unsupportUserParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/unsupport`, {
    method: "PUT",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<UnsupportUserResponse>(
    res,
    unsupportUserResponseSchema,
  );
}

// ---- Supporting List ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#supporting-list //
// ------------------------------------------------- //

const getSupportingListParamsSchema = z.object({
  offset: z.number().min(0).optional(),
  limit: z.number().min(1).max(20).optional(),
});
export type GetSupportingListParams = z.infer<
  typeof getSupportingListParamsSchema
>;

const getSupportingListResponseSchema = z.looseObject({
  total: z.number(),
  supporting: z.array(supporterUserSchema),
});
export type GetSupportingListResponse = z.infer<
  typeof getSupportingListResponseSchema
>;

export async function getSupportingList(
  userId: string,
  params: GetSupportingListParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetSupportingListResponse>> {
  const parsedParams = getSupportingListParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/users/${encodePathSegment(userId)}/supporting`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetSupportingListResponse>(
    res,
    getSupportingListResponseSchema,
  );
}

// ---- Supporter List ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#supporter-list //
// ------------------------------------------------ //

const getSupporterListParamsSchema = z.object({
  offset: z.number().min(0).optional(),
  limit: z.number().min(1).max(20).optional(),
  sort: z.enum(["new", "ranking"]),
});
export type GetSupporterListParams = z.infer<
  typeof getSupporterListParamsSchema
>;

const getSupporterListResponseSchema = z.looseObject({
  total: z.number(),
  supporters: z.array(supporterUserSchema),
});
export type GetSupporterListResponse = z.infer<
  typeof getSupporterListResponseSchema
>;

export async function getSupporterList(
  userId: string,
  params: GetSupporterListParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetSupporterListResponse>> {
  const parsedParams = getSupporterListParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/users/${encodePathSegment(userId)}/supporters`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetSupporterListResponse>(
    res,
    getSupporterListResponseSchema,
  );
}
