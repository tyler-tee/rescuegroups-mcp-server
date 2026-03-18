import { z } from "zod";

export const filterOperationEnum = z.enum([
  "equal",
  "notequal",
  "lessthan",
  "lessthanorequal",
  "greaterthan",
  "greaterthanorequal",
  "contains",
  "notcontains",
  "blank",
  "notblank",
]);

export const filterSchema = z.object({
  fieldName: z.string().describe("API field name, e.g. 'animals.breedPrimary'"),
  operation: filterOperationEnum,
  criteria: z.string().describe("Value to filter by"),
});

export const animalViewEnum = z
  .enum([
    "available",
    "adopted",
    "haspic",
    "isspecialneeds",
    "isneedingfoster",
    "urgent",
    "dogs",
    "cats",
    "birds",
    "rabbits",
    "ferrets",
    "horses",
    "pigs",
    "barnyard",
    "reptiles",
    "smallfurry",
  ])
  .describe("Search view controlling the base dataset");
