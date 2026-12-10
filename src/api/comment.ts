import z from "zod";
import { commentSchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { encodePathSegment, setSearchParams } from "../utils";

// ---- Get Comments ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-comments //
// ---------------------------------------------- //

const getCommentsParamsSchema = z.object({
  offset: z.number().min(0).optional(),
  limit: z.number().min(1).max(50).optional(),
  slice_id: z.string().optional(),
});
export type GetCommentsParams = z.infer<typeof getCommentsParamsSchema>;

const getCommentsResponseSchema = z.looseObject({
  movie_id: z.string(),
  all_count: z.number(),
  comments: z.array(commentSchema),
});
export type GetCommentsResponse = z.infer<typeof getCommentsResponseSchema>;

export async function getComments(
  movieId: string,
  params: GetCommentsParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetCommentsResponse>> {
  const parsedParams = getCommentsParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/movies/${encodePathSegment(movieId)}/comments`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetCommentsResponse>(res, getCommentsResponseSchema);
}

// ---- Post Comment ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-comments //
// ---------------------------------------------- //

const postCommentParamsSchema = z.object({
  comment: z.string().min(1).max(140),
});
export type PostCommentParams = z.infer<typeof postCommentParamsSchema>;

const postCommentResponseSchema = z.looseObject({
  movie_id: z.string(),
  all_count: z.number(),
  comment: commentSchema,
});
export type PostCommentResponse = z.infer<typeof postCommentResponseSchema>;

export async function postComment(
  movieId: string,
  params: PostCommentParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<PostCommentResponse>> {
  const parsedParams = postCommentParamsSchema.parse(params);
  const headers = new Headers(option.headers);
  headers.set("Content-Type", "application/json");
  const res = await fetch(
    `${option.baseUrl}/movies/${encodePathSegment(movieId)}/comments`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(parsedParams),
    },
  );
  return formatResponse<PostCommentResponse>(res, postCommentResponseSchema);
}

// ---- Delete Comment ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#delete-comment //
// ------------------------------------------------ //

const deleteCommentResponseSchema = z.object({
  comment_id: z.string(),
});
export type DeleteCommentResponse = z.infer<typeof deleteCommentResponseSchema>;

export async function deleteComment(
  movieId: string,
  commentId: string,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<DeleteCommentResponse>> {
  const res = await fetch(
    `${option.baseUrl}/movies/${encodePathSegment(movieId)}/comments/${encodePathSegment(commentId)}`,
    {
      method: "DELETE",
      headers: option.headers,
    },
  );
  return formatResponse<DeleteCommentResponse>(
    res,
    deleteCommentResponseSchema,
  );
}
