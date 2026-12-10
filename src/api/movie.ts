import z from "zod";
import { movieSchema, userSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { encodePathSegment, setSearchParams } from "../utils";

// ---- Get Movie Info ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-movie-info //
// ------------------------------------------------ //

const getMovieInfoResponseSchema = z.looseObject({
  movie: movieSchema,
  broadcaster: userSchema,
  tags: z.array(z.string()),
});
export type GetMovieInfoResponse = z.infer<typeof getMovieInfoResponseSchema>;

export async function getMovieInfo(
  movieId: string,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetMovieInfoResponse>> {
  const res = await fetch(
    `${option.baseUrl}/movies/${encodePathSegment(movieId)}`,
    {
      headers: option.headers,
    },
  );
  return formatResponse<GetMovieInfoResponse>(res, getMovieInfoResponseSchema);
}

// ---- Get Movies by User ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-movies-by-user //
// ---------------------------------------------------- //

const getMoviesByUserParamsSchema = z.object({
  offset: z.number().min(0).max(1000).optional(),
  limit: z.number().min(1).max(50).optional(),
  slice_id: z.string().optional(),
});
export type GetMoviesByUserParams = z.infer<typeof getMoviesByUserParamsSchema>;

const getMoviesByUserResponseSchema = z.looseObject({
  total_count: z.number(),
  movies: z.array(movieSchema),
});
export type GetMoviesByUserResponse = z.infer<
  typeof getMoviesByUserResponseSchema
>;

export async function getMoviesByUser(
  userId: string,
  params: GetMoviesByUserParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetMoviesByUserResponse>> {
  const parsedParams = getMoviesByUserParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/users/${encodePathSegment(userId)}/movies`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetMoviesByUserResponse>(
    res,
    getMoviesByUserResponseSchema,
  );
}

// ---- Get Current Live ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-current-live //
// -------------------------------------------------- //

const getCurrentLiveResponseSchema = z.looseObject({
  movie: movieSchema,
  broadcaster: userSchema,
  tags: z.array(z.string()),
});
export type GetCurrentLiveResponse = z.infer<
  typeof getCurrentLiveResponseSchema
>;

export async function getCurrentLive(
  userId: string,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetCurrentLiveResponse>> {
  const res = await fetch(
    `${option.baseUrl}/users/${encodePathSegment(userId)}/current_live`,
    {
      headers: option.headers,
    },
  );
  return formatResponse<GetCurrentLiveResponse>(
    res,
    getCurrentLiveResponseSchema,
  );
}

// ---- Set Current Live Subtitle ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#set-current-live-subtitle //
// ----------------------------------------------------------- //

const setCurrentLiveSubtitleParamsSchema = z.object({
  subtitle: z.string().min(1).max(34),
});
export type SetCurrentLiveSubtitleParams = z.infer<
  typeof setCurrentLiveSubtitleParamsSchema
>;

const setCurrentLiveSubtitleResponseSchema = z.looseObject({
  movie_id: z.string(),
  subtitle: z.string(),
});
export type SetCurrentLiveSubtitleResponse = z.infer<
  typeof setCurrentLiveSubtitleResponseSchema
>;

export async function setCurrentLiveSubtitle(
  params: SetCurrentLiveSubtitleParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<SetCurrentLiveSubtitleResponse>> {
  const parsedParams = setCurrentLiveSubtitleParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/movies/subtitle`, {
    method: "POST",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<SetCurrentLiveSubtitleResponse>(
    res,
    setCurrentLiveSubtitleResponseSchema,
  );
}

// ---- Unset Current Live Subtitle ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#unset-current-live-subtitle //
// ------------------------------------------------------------- //

const unsetCurrentLiveSubtitleResponseSchema = z.looseObject({
  movie_id: z.string(),
  subtitle: z.null(),
});
export type UnsetCurrentLiveSubtitleResponse = z.infer<
  typeof unsetCurrentLiveSubtitleResponseSchema
>;

export async function unsetCurrentLiveSubtitle(
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<UnsetCurrentLiveSubtitleResponse>> {
  const res = await fetch(`${option.baseUrl}/movies/subtitle`, {
    method: "DELETE",
    headers: option.headers,
  });
  return formatResponse<UnsetCurrentLiveSubtitleResponse>(
    res,
    unsetCurrentLiveSubtitleResponseSchema,
  );
}

// ---- Set Current Live Hashtag ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#set-current-live-hashtag //
// ---------------------------------------------------------- //

const setCurrentLiveHashtagParamsSchema = z.object({
  hashtag: z
    .string()
    .min(1)
    .max(26)
    .regex(/^[\p{L}\p{N}]+$/u, {
      message: "Hashtag can only contain letters and numbers.",
    }),
});
export type SetCurrentLiveHashtagParams = z.infer<
  typeof setCurrentLiveHashtagParamsSchema
>;

const setCurrentLiveHashtagResponseSchema = z.looseObject({
  movie_id: z.string(),
  hashtag: z.string(),
});
export type SetCurrentLiveHashtagResponse = z.infer<
  typeof setCurrentLiveHashtagResponseSchema
>;

export async function setCurrentLiveHashtag(
  params: SetCurrentLiveHashtagParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<SetCurrentLiveHashtagResponse>> {
  const parsedParams = setCurrentLiveHashtagParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${option.baseUrl}/movies/hashtag`, {
    method: "POST",
    headers,
    body: JSON.stringify(parsedParams),
  });
  return formatResponse<SetCurrentLiveHashtagResponse>(
    res,
    setCurrentLiveHashtagResponseSchema,
  );
}

// ---- Unset Current Live Hashtag ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#unset-current-live-hashtag //
// ------------------------------------------------------------ //

const unsetCurrentLiveHashtagResponseSchema = z.looseObject({
  movie_id: z.string(),
  hashtag: z.null(),
});
export type UnsetCurrentLiveHashtagResponse = z.infer<
  typeof unsetCurrentLiveHashtagResponseSchema
>;

export async function unsetCurrentLiveHashtag(
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<UnsetCurrentLiveHashtagResponse>> {
  const res = await fetch(`${option.baseUrl}/movies/hashtag`, {
    method: "DELETE",
    headers: option.headers,
  });
  return formatResponse<UnsetCurrentLiveHashtagResponse>(
    res,
    unsetCurrentLiveHashtagResponseSchema,
  );
}
