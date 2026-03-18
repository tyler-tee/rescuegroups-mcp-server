export interface Env {
  MCP_OBJECT: DurableObjectNamespace;
  RESCUEGROUPS_API_KEY: string;
}

export interface JsonApiResource {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<
    string,
    { data: { type: string; id: string } | { type: string; id: string }[] }
  >;
  links?: Record<string, string>;
}

export interface JsonApiResponse {
  data: JsonApiResource | JsonApiResource[];
  included?: JsonApiResource[];
  meta?: { count?: number; pages?: number; page?: number };
}

export interface ApiFilter {
  fieldName: string;
  operation: string;
  criteria: string;
}

export interface SearchBody {
  data: {
    filterRadius?: { miles?: number; kilometers?: number; postalcode?: string };
    filters?: ApiFilter[];
    filterProcessing?: string;
  };
}

export type ToolResult = {
  content: { type: "text"; text: string }[];
  isError?: boolean;
};
