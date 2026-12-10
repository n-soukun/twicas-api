import type { TwiCasAPIFetchOptions } from ".";
import { readJsonBody } from "./common";
import { TwiCasAPIError } from "./errors";
import { encodePathSegment } from "../utils";

// ---- Get Live Thumbnail Image ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-live-thumbnail-image //
// ---------------------------------------------------------- //

export function createLiveThumbnailUrl(
  userId: string,
  option: TwiCasAPIFetchOptions
): string {
  return `${option.baseUrl}/users/${encodePathSegment(userId)}/live/thumbnail`;
}

export async function getLiveThumbnailImage(
  userId: string,
  option: TwiCasAPIFetchOptions
): Promise<Response> {
  // image/jpeg or image/png
  const res = await fetch(createLiveThumbnailUrl(userId, option), {
    headers: option.headers,
  });
  if (!res.ok) {
    const body = await readJsonBody(res);
    throw new TwiCasAPIError(body.ok ? body.data : undefined, res);
  }
  return res;
}
