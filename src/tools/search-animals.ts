import { z } from "zod";
import { callApi, errorResult } from "../api-client";
import { formatResponse } from "../format";
import { animalViewEnum, filterSchema } from "../schemas";
import type { ApiFilter, Env, SearchBody, ToolResult } from "../types";

export const searchAnimalsSchema = {
  id: z.string().optional().describe("Specific animal ID to look up directly"),
  view: animalViewEnum.default("available"),
  postalCode: z.string().optional().describe("US zip/postal code for location-based search"),
  miles: z.number().optional().describe("Search radius in miles from postalCode (default 50)"),
  species: z.string().optional().describe("Species name, e.g. 'Dog', 'Cat'"),
  breed: z.string().optional().describe("Primary breed name (partial match), e.g. 'Labrador'"),
  sex: z.enum(["Male", "Female"]).optional(),
  ageGroup: z.enum(["Baby", "Young", "Adult", "Senior"]).optional(),
  sizeGroup: z.enum(["Small", "Medium", "Large", "X-Large"]).optional(),
  goodWithCats: z.boolean().optional().describe("Animal is OK with cats"),
  goodWithDogs: z.boolean().optional().describe("Animal is OK with dogs"),
  goodWithKids: z.boolean().optional().describe("Animal is OK with children"),
  isSpecialNeeds: z.boolean().optional(),
  name: z.string().optional().describe("Animal name (partial match)"),
  filters: z.array(filterSchema).optional().describe("Additional raw API filters"),
  page: z.number().optional().describe("Page number (default 1)"),
  limit: z.number().optional().describe("Results per page, max 250 (default 25)"),
  sort: z.string().optional().describe("Sort field with +/- prefix, e.g. '-animals.updatedDate'"),
  fields: z.array(z.string()).optional().describe("Specific fields to return"),
  include: z
    .array(z.string())
    .optional()
    .describe("Related resources to include, e.g. ['pictures','breeds','colors','orgs']"),
};

export async function handleSearchAnimals(
  env: Env,
  params: z.infer<z.ZodObject<typeof searchAnimalsSchema>>
): Promise<ToolResult> {
  try {
    if (params.id) {
      const res = await callApi(env, "GET", `/public/animals/${params.id}`, undefined, {
        fields: params.fields,
        include: params.include ?? ["pictures", "breeds"],
      });
      return formatResponse(res, "animals");
    }

    const filters = buildFilters(params);
    const body: SearchBody = { data: {} };

    if (params.postalCode) {
      body.data.filterRadius = {
        miles: params.miles ?? 50,
        postalcode: params.postalCode,
      };
    }
    if (filters.length > 0) {
      body.data.filters = filters;
      body.data.filterProcessing = "1";
    }

    const view = params.view ?? "available";
    const res = await callApi(env, "POST", `/public/animals/search/${view}/`, body, {
      page: params.page ?? 1,
      limit: params.limit ?? 25,
      sort: params.sort,
      fields: params.fields,
      include: params.include ?? ["pictures", "breeds"],
    });
    return formatResponse(res, "animals");
  } catch (err) {
    return errorResult(err);
  }
}

function buildFilters(params: Record<string, unknown>): ApiFilter[] {
  const filters: ApiFilter[] = [];

  if (params.breed)
    filters.push({ fieldName: "animals.breedPrimary", operation: "contains", criteria: String(params.breed) });
  if (params.sex)
    filters.push({ fieldName: "animals.sex", operation: "equal", criteria: String(params.sex) });
  if (params.ageGroup)
    filters.push({ fieldName: "animals.ageGroup", operation: "equal", criteria: String(params.ageGroup) });
  if (params.sizeGroup)
    filters.push({ fieldName: "animals.sizeGroup", operation: "equal", criteria: String(params.sizeGroup) });
  if (params.species)
    filters.push({ fieldName: "animals.species", operation: "equal", criteria: String(params.species) });
  if (params.name)
    filters.push({ fieldName: "animals.name", operation: "contains", criteria: String(params.name) });
  if (params.goodWithCats === true)
    filters.push({ fieldName: "animals.isCatsOk", operation: "equal", criteria: "Yes" });
  if (params.goodWithDogs === true)
    filters.push({ fieldName: "animals.isDogsOk", operation: "equal", criteria: "Yes" });
  if (params.goodWithKids === true)
    filters.push({ fieldName: "animals.isKidsOk", operation: "equal", criteria: "Yes" });
  if (params.isSpecialNeeds !== undefined)
    filters.push({
      fieldName: "animals.isSpecialNeeds",
      operation: "equal",
      criteria: params.isSpecialNeeds ? "Yes" : "No",
    });

  if (Array.isArray(params.filters)) {
    for (const f of params.filters as ApiFilter[]) {
      filters.push(f);
    }
  }

  return filters;
}
