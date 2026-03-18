import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import { filterSchema } from "../schemas";
import type { ApiFilter, Env, SearchBody, ToolResult } from "../types";

export const searchOrgsSchema = {
  id: z.string().optional().describe("Specific organization ID to look up"),
  name: z.string().optional().describe("Organization name (partial match)"),
  city: z.string().optional(),
  state: z.string().optional().describe("US state abbreviation, e.g. 'CA'"),
  postalCode: z.string().optional().describe("Postal code for location-based search"),
  miles: z.number().optional().describe("Search radius in miles (default 50)"),
  filters: z.array(filterSchema).optional().describe("Additional raw API filters"),
  page: z.number().optional(),
  limit: z.number().optional().describe("Results per page, max 250 (default 25)"),
  sort: z.string().optional(),
  fields: z.array(z.string()).optional(),
  include: z.array(z.string()).optional(),
};

export async function handleSearchOrgs(
  env: Env,
  params: z.infer<z.ZodObject<typeof searchOrgsSchema>>
): Promise<ToolResult> {
  try {
    if (params.id) {
      const res = await callApi(env, "GET", `/public/orgs/${params.id}`, undefined, {
        fields: params.fields,
        include: params.include,
      });
      return formatResponse(res, "organizations");
    }

    const filters: ApiFilter[] = [];
    if (params.name)
      filters.push({ fieldName: "orgs.name", operation: "contains", criteria: params.name });
    if (params.city)
      filters.push({ fieldName: "orgs.city", operation: "equal", criteria: params.city });
    if (params.state)
      filters.push({ fieldName: "orgs.state", operation: "equal", criteria: params.state });
    if (params.filters) filters.push(...params.filters);

    const body: SearchBody = { data: {} };
    if (params.postalCode) {
      body.data.filterRadius = { miles: params.miles ?? 50, postalcode: params.postalCode };
    }
    if (filters.length > 0) {
      body.data.filters = filters;
      body.data.filterProcessing = "1";
    }

    const res = await callApi(env, "POST", `/public/orgs/search/`, body, {
      page: params.page ?? 1,
      limit: params.limit ?? 25,
      sort: params.sort,
      fields: params.fields,
      include: params.include,
    });
    return formatResponse(res, "organizations");
  } catch (err) {
    return errorResult(err);
  }
}
