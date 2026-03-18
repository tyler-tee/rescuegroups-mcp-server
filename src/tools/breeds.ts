import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import type { Env, ToolResult } from "../types";

export const breedsSchema = {
  id: z.string().optional().describe("Specific breed ID"),
  speciesId: z.string().optional().describe("Filter breeds by species ID"),
  name: z.string().optional().describe("Search breeds by name (partial match)"),
  page: z.number().optional(),
  limit: z.number().optional().describe("Results per page (default 100)"),
};

export async function handleBreeds(
  env: Env,
  params: z.infer<z.ZodObject<typeof breedsSchema>>
): Promise<ToolResult> {
  try {
    const query = { page: params.page ?? 1, limit: params.limit ?? 100 };

    if (params.id) {
      const res = await callApi(env, "GET", `/public/animals/breeds/${params.id}`);
      return formatResponse(res, "breeds");
    }

    if (params.speciesId) {
      const res = await callApi(
        env,
        "GET",
        `/public/animals/species/${params.speciesId}/breeds/`,
        undefined,
        query
      );
      return formatResponse(res, "breeds");
    }

    if (params.name) {
      const body = {
        data: {
          filters: [{ fieldName: "breeds.name", operation: "contains", criteria: params.name }],
          filterProcessing: "1",
        },
      };
      const res = await callApi(env, "POST", `/public/animals/breeds/search/`, body, query);
      return formatResponse(res, "breeds");
    }

    const res = await callApi(env, "GET", `/public/animals/breeds/`, undefined, query);
    return formatResponse(res, "breeds");
  } catch (err) {
    return errorResult(err);
  }
}
