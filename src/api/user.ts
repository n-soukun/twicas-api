import z from "zod";
import { userSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { encodePathSegment } from "../utils";

// ---- Get User Info ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-user-info //
// ----------------------------------------------- //

const getUserInfoResponseSchema = z.looseObject({
  user: userSchema,
  supporter_count: z.number(),
  supporting_count: z.number(),
});
export type GetUserInfoResponse = z.infer<typeof getUserInfoResponseSchema>;

export async function getUserInfo(
  userId: string,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetUserInfoResponse>> {
  const res = await fetch(
    `${option.baseUrl}/users/${encodePathSegment(userId)}`,
    {
      headers: option.headers,
    },
  );
  return formatResponse<GetUserInfoResponse>(res, getUserInfoResponseSchema);
}

// ---- Verify Credentials ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#verify-credentials //
// ---------------------------------------------------- //

const appSchema = z.looseObject({
  client_id: z.string(),
  name: z.string(),
  owner_user_id: z.string(),
});
export type App = z.infer<typeof appSchema>;

const verifyCredentialsResponseSchema = z.looseObject({
  app: appSchema,
  user: userSchema,
  supporter_count: z.number(),
  supporting_count: z.number(),
});
export type VerifyCredentialsResponse = z.infer<
  typeof verifyCredentialsResponseSchema
>;

export async function verifyCredentials(
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<VerifyCredentialsResponse>> {
  const res = await fetch(`${option.baseUrl}/verify_credentials`, {
    headers: option.headers,
  });
  return formatResponse<VerifyCredentialsResponse>(
    res,
    verifyCredentialsResponseSchema,
  );
}
