import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import type { Env, ToolResult } from "../types";

export const speciesSchema = {
  id: z.string().optional().describe("Specific species ID"),
};

export async function handleSpecies(
  env: Env,
  params: z.infer<z.ZodObject<typeof speciesSchema>>
): Promise<ToolResult> {
  try {
    if (params.id) {
      const res = await callApi(env, "GET", `/public/animals/species/${params.id}`);
      return formatResponse(res, "species");
    }
    const res = await callApi(env, "GET", `/public/animals/species/`);
    return formatResponse(res, "species");
  } catch (err) {
    return errorResult(err);
  }
}
