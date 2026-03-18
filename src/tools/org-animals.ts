import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import { animalViewEnum, filterSchema } from "../schemas";
import type { ApiFilter, Env, SearchBody, ToolResult } from "../types";

export const orgAnimalsSchema = {
  orgId: z.string().describe("Organization ID (required)"),
  view: animalViewEnum.optional().describe("Search view, e.g. 'available', 'dogs', 'cats'"),
  breed: z.string().optional().describe("Filter by breed (partial match)"),
  species: z.string().optional().describe("Filter by species name"),
  filters: z.array(filterSchema).optional(),
  page: z.number().optional(),
  limit: z.number().optional().describe("Results per page, max 250 (default 25)"),
  sort: z.string().optional(),
  fields: z.array(z.string()).optional(),
  include: z.array(z.string()).optional(),
};

export async function handleOrgAnimals(
  env: Env,
  params: z.infer<z.ZodObject<typeof orgAnimalsSchema>>
): Promise<ToolResult> {
  try {
    const filters: ApiFilter[] = [];
    if (params.breed)
      filters.push({ fieldName: "animals.breedPrimary", operation: "contains", criteria: params.breed });
    if (params.species)
      filters.push({ fieldName: "animals.species", operation: "equal", criteria: params.species });
    if (params.filters) filters.push(...params.filters);

    const hasSearch = filters.length > 0 || params.view;
    const query = {
      page: params.page ?? 1,
      limit: params.limit ?? 25,
      sort: params.sort,
      fields: params.fields,
      include: params.include ?? ["pictures", "breeds"],
    };

    if (hasSearch) {
      const view = params.view ?? "available";
      const body: SearchBody = { data: {} };
      if (filters.length > 0) {
        body.data.filters = filters;
        body.data.filterProcessing = "1";
      }
      const res = await callApi(
        env,
        "POST",
        `/public/orgs/${params.orgId}/animals/search/${view}/`,
        body,
        query
      );
      return formatResponse(res, "animals");
    }

    const res = await callApi(env, "GET", `/public/orgs/${params.orgId}/animals/`, undefined, query);
    return formatResponse(res, "animals");
  } catch (err) {
    return errorResult(err);
  }
}
