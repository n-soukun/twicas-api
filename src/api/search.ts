import z from "zod";
import { movieSchema, userSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { setSearchParams } from "../utils";

// ---- Search Users ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#search-users //
// ---------------------------------------------- //

const searchUsersParamsSchema = z.object({
  words: z.string(),
  limit: z.number().min(1).max(50).optional(),
  lang: z.literal("ja"),
});
export type SearchUsersParams = z.infer<typeof searchUsersParamsSchema>;

const searchUsersResponseSchema = z.looseObject({
  users: z.array(userSchema),
});
export type SearchUsersResponse = z.infer<typeof searchUsersResponseSchema>;

export async function searchUsers(
  params: SearchUsersParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<SearchUsersResponse>> {
  const parsedParams = searchUsersParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/search/users`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<SearchUsersResponse>(res, searchUsersResponseSchema);
}

// ---- Search Live Movies ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#search-live-movies //
// ---------------------------------------------------- //

const searchLiveMoviesParamsSchema = z
  .object({
    limit: z.number().min(1).max(100).optional(),
    type: z.enum(["tag", "word", "category"]),
    context: z.string(),
    lang: z.literal("ja"),
  })
  .or(
    z.object({
      limit: z.number().min(1).max(100).optional(),
      type: z.enum(["new", "recommend"]),
      lang: z.literal("ja"),
    }),
  );
export type SearchLiveMoviesParams = z.infer<
  typeof searchLiveMoviesParamsSchema
>;

const searchLiveMoviesResponseSchema = z.looseObject({
  movies: z.array(
    z.object({
      movie: movieSchema,
      broadcaster: userSchema,
      tags: z.array(z.string()),
    }),
  ),
});
export type SearchLiveMoviesResponse = z.infer<
  typeof searchLiveMoviesResponseSchema
>;

export async function searchLiveMovies(
  params: SearchLiveMoviesParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<SearchLiveMoviesResponse>> {
  const parsedParams = searchLiveMoviesParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/search/lives`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<SearchLiveMoviesResponse>(
    res,
    searchLiveMoviesResponseSchema,
  );
}
