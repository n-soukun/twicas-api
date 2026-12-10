import z from "zod";
import { categorySchema } from "../common/schema";
import { TwiCasAPIFetchOptions } from ".";
import { formatResponse, TwiCasAPIEndpointFnReturn } from "./common";
import { setSearchParams } from "../utils";

// ---- Get Categories ---------------------------- //
// https://apiv2-doc.twitcasting.tv/#get-categories //
// ------------------------------------------------ //

const getCategoriesParamsSchema = z.object({
  lang: z.enum(["ja", "en"]),
});
export type GetCategoriesParams = z.infer<typeof getCategoriesParamsSchema>;

const getCategoriesResponseSchema = z.looseObject({
  categories: z.array(categorySchema),
});
export type GetCategoriesResponse = z.infer<typeof getCategoriesResponseSchema>;

export async function getCategories(
  params: GetCategoriesParams,
  option: TwiCasAPIFetchOptions,
): Promise<TwiCasAPIEndpointFnReturn<GetCategoriesResponse>> {
  const parsedParams = getCategoriesParamsSchema.parse(params);
  const url = setSearchParams(
    new URL(`${option.baseUrl}/categories`),
    parsedParams,
  );
  const res = await fetch(url.toString(), { headers: option.headers });
  return formatResponse<GetCategoriesResponse>(
    res,
    getCategoriesResponseSchema,
  );
}
