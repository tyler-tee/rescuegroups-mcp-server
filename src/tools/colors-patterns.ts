import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import type { Env, ToolResult } from "../types";

export const colorsAndPatternsSchema = {
  type: z.enum(["colors", "patterns"]).describe("Whether to list colors or patterns"),
  id: z.string().optional().describe("Specific color or pattern ID"),
  speciesId: z.string().optional().describe("Filter by species ID"),
  page: z.number().optional(),
  limit: z.number().optional().describe("Results per page (default 100)"),
};

export async function handleColorsAndPatterns(
  env: Env,
  params: z.infer<z.ZodObject<typeof colorsAndPatternsSchema>>
): Promise<ToolResult> {
  try {
    const kind = params.type; // "colors" or "patterns"
    const query = { page: params.page ?? 1, limit: params.limit ?? 100 };

    if (params.id) {
      const res = await callApi(env, "GET", `/public/animals/${kind}/${params.id}`);
      return formatResponse(res, kind);
    }

    if (params.speciesId) {
      const res = await callApi(
        env,
        "GET",
        `/public/animals/species/${params.speciesId}/${kind}/`,
        undefined,
        query
      );
      return formatResponse(res, kind);
    }

    const res = await callApi(env, "GET", `/public/animals/${kind}/`, undefined, query);
    return formatResponse(res, kind);
  } catch (err) {
    return errorResult(err);
  }
}
