import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import type { Env, ToolResult } from "../types";

export const statusesSchema = {
  id: z.string().optional().describe("Specific status ID"),
};

export async function handleStatuses(
  env: Env,
  params: z.infer<z.ZodObject<typeof statusesSchema>>
): Promise<ToolResult> {
  try {
    if (params.id) {
      const res = await callApi(env, "GET", `/public/animals/statuses/${params.id}`);
      return formatResponse(res, "statuses");
    }
    const res = await callApi(env, "GET", `/public/animals/statuses/`);
    return formatResponse(res, "statuses");
  } catch (err) {
    return errorResult(err);
  }
}
