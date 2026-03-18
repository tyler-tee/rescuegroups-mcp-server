import type { Env, JsonApiResponse, ToolResult } from "./types";

const BASE_URL = "https://api.rescuegroups.org/v5";

interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  fields?: string[];
  include?: string[];
}

export async function callApi(
  env: Env,
  method: "GET" | "POST",
  path: string,
  body?: object,
  query?: QueryParams
): Promise<JsonApiResponse> {
  const url = new URL(`${BASE_URL}${path}`);

  if (query) {
    if (query.page) url.searchParams.set("page", String(query.page));
    if (query.limit) url.searchParams.set("limit", String(query.limit));
    if (query.sort) url.searchParams.set("sort", query.sort);
    if (query.fields?.length) {
      url.searchParams.set("fields[]", query.fields.join(","));
    }
    if (query.include?.length) {
      url.searchParams.set("include[]", query.include.join(","));
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/vnd.api+json",
  };
  if (env.RESCUEGROUPS_API_KEY) {
    headers["Authorization"] = env.RESCUEGROUPS_API_KEY;
  }

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: method === "POST" && body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new ApiError(res.status, text || res.statusText);
  }

  return (await res.json()) as JsonApiResponse;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: string
  ) {
    super(`RescueGroups API error ${status}: ${body}`);
  }
}

export function errorResult(err: unknown): ToolResult {
  if (err instanceof ApiError) {
    if (err.status === 404) {
      return { content: [{ type: "text", text: "Not found." }], isError: true };
    }
    if (err.status === 429) {
      return {
        content: [
          {
            type: "text",
            text: "Rate limited by RescueGroups API. Please wait a moment and try again.",
          },
        ],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: `API error (${err.status}): ${err.body}` }],
      isError: true,
    };
  }
  const msg = err instanceof Error ? err.message : String(err);
  return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
}
