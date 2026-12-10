import z from "zod";
import type { TwiCasAPIRateLimit } from ".";
import { TwiCasAPIError } from "./errors";

export interface TwiCasAPIEndpointFnReturn<T> {
  data: T;
  /** fetch の生の `Response` */
  rawResponse: Response;
  rateLimit: TwiCasAPIRateLimit;
}

/**
 * レスポンスボディを JSON として読み取る。JSON でない場合は `{ ok: false }` を返す。
 */
export async function readJsonBody(
  res: Response,
): Promise<{ ok: true; data: unknown } | { ok: false }> {
  const text = await res.text();
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

export async function formatResponse<T>(
  res: Response,
  schema: z.ZodType<T>,
): Promise<TwiCasAPIEndpointFnReturn<T>> {
  const body = await readJsonBody(res);

  if (!res.ok) {
    throw new TwiCasAPIError(body.ok ? body.data : undefined, res);
  }
  if (!body.ok) {
    throw new Error(
      `Failed to parse TwiCas API response as JSON (status: ${res.status})`,
    );
  }

  return {
    data: schema.parse(body.data),
    rawResponse: res,
    rateLimit: {
      limit: Number(res.headers.get("X-Rate-Limit-Limit") ?? -1),
      remaining: Number(res.headers.get("X-Rate-Limit-Remaining") ?? -1),
      reset: Number(res.headers.get("X-Rate-Limit-Reset") ?? -1),
    },
  };
}
