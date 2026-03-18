import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Env } from "./types";
import { searchAnimalsSchema, handleSearchAnimals } from "./tools/search-animals";
import { searchOrgsSchema, handleSearchOrgs } from "./tools/search-orgs";
import { orgAnimalsSchema, handleOrgAnimals } from "./tools/org-animals";
import { breedsSchema, handleBreeds } from "./tools/breeds";
import { speciesSchema, handleSpecies } from "./tools/species";
import { colorsAndPatternsSchema, handleColorsAndPatterns } from "./tools/colors-patterns";
import { statusesSchema, handleStatuses } from "./tools/statuses";

export class RescueGroupsMCP extends McpAgent<Env, {}, {}> {
  server = new McpServer({
    name: "RescueGroups",
    version: "1.0.0",
  });

  async init() {
    this.server.tool(
      "search_animals",
      "Search for adoptable animals by location, breed, species, size, age, and more. Returns a list of animals matching your criteria with key details and photos.",
      searchAnimalsSchema,
      async (params) => handleSearchAnimals(this.env, params)
    );

    this.server.tool(
      "search_organizations",
      "Search for animal rescue organizations by name, location, or state.",
      searchOrgsSchema,
      async (params) => handleSearchOrgs(this.env, params)
    );

    this.server.tool(
      "get_org_animals",
      "Get animals from a specific rescue organization by org ID.",
      orgAnimalsSchema,
      async (params) => handleOrgAnimals(this.env, params)
    );

    this.server.tool(
      "list_breeds",
      "List or search animal breeds, optionally filtered by species.",
      breedsSchema,
      async (params) => handleBreeds(this.env, params)
    );

    this.server.tool(
      "list_species",
      "List all animal species (Dog, Cat, Bird, etc.) with their IDs.",
      speciesSchema,
      async (params) => handleSpecies(this.env, params)
    );

    this.server.tool(
      "list_colors_and_patterns",
      "List animal colors or patterns, optionally filtered by species.",
      colorsAndPatternsSchema,
      async (params) => handleColorsAndPatterns(this.env, params)
    );

    this.server.tool(
      "list_statuses",
      "List animal status values (Available, Adopted, etc.).",
      statusesSchema,
      async (params) => handleStatuses(this.env, params)
    );
  }
}

export default RescueGroupsMCP.serve("/mcp", { binding: "MCP_OBJECT" });
