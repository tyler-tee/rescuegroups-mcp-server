import type { JsonApiResource, JsonApiResponse, ToolResult } from "./types";

export function formatResponse(response: JsonApiResponse, resourceLabel: string): ToolResult {
  const data = Array.isArray(response.data) ? response.data : [response.data];
  const included = response.included ?? [];
  const meta = response.meta;

  if (data.length === 0) {
    return text(`No ${resourceLabel} found.`);
  }

  const lines: string[] = [];

  if (meta?.count !== undefined) {
    const pageInfo = meta.pages ? ` (page ${meta.page ?? 1} of ${meta.pages})` : "";
    lines.push(`Found ${meta.count} ${resourceLabel}${pageInfo}:\n`);
  }

  for (let i = 0; i < data.length; i++) {
    const resource = data[i];
    const attrs = resource.attributes;
    const type = resource.type;

    if (type === "animals") {
      lines.push(formatAnimal(resource, included, i + 1));
    } else if (type === "orgs") {
      lines.push(formatOrg(resource, i + 1));
    } else {
      lines.push(formatGeneric(resource, i + 1));
    }
  }

  return text(lines.join("\n"));
}

function formatAnimal(r: JsonApiResource, included: JsonApiResource[], n: number): string {
  const a = r.attributes;
  const name = a.name ?? "Unknown";
  const breed = a.breedPrimary ?? a.breedPrimaryString ?? "";
  const breedSecondary = a.breedSecondary ?? a.breedSecondaryString ?? "";
  const breedStr = breedSecondary ? `${breed} / ${breedSecondary}` : breed;
  const sex = a.sex ?? "";
  const age = a.ageGroup ?? a.ageString ?? "";
  const size = a.sizeGroup ?? "";
  const species = a.species ?? a.speciesString ?? "";
  const status = a.status ?? a.statusString ?? "";

  const location = [a.locationCitystate, a.locationPostalcode].filter(Boolean).join(" ");
  const org = a.orgName ?? "";

  const lines = [`${n}. ${name} (ID: ${r.id}) — ${species}, ${breedStr}`];
  lines.push(`   ${sex} | ${age} | ${size} | Status: ${status}`);
  if (location) lines.push(`   Location: ${location}`);
  if (org) lines.push(`   Organization: ${org}`);

  const compat: string[] = [];
  if (a.isDogsOk === "Yes") compat.push("dogs");
  if (a.isCatsOk === "Yes") compat.push("cats");
  if (a.isKidsOk === "Yes") compat.push("kids");
  if (compat.length) lines.push(`   Good with: ${compat.join(", ")}`);
  if (a.isSpecialNeeds === "Yes") lines.push(`   Special needs: Yes`);

  const pic = findPicture(r, included);
  if (pic) lines.push(`   Photo: ${pic}`);
  if (a.url) lines.push(`   URL: ${a.url}`);

  return lines.join("\n");
}

function formatOrg(r: JsonApiResource, n: number): string {
  const a = r.attributes;
  const name = a.name ?? "Unknown";
  const location = [a.citystate, a.postalcode, a.country].filter(Boolean).join(" ");
  const lines = [`${n}. ${name} (ID: ${r.id})`];
  if (location) lines.push(`   Location: ${location}`);
  if (a.phone) lines.push(`   Phone: ${a.phone}`);
  if (a.email) lines.push(`   Email: ${a.email}`);
  if (a.url) lines.push(`   URL: ${a.url}`);
  if (a.type) lines.push(`   Type: ${a.type}`);
  return lines.join("\n");
}

function formatGeneric(r: JsonApiResource, n: number): string {
  const a = r.attributes;
  const name = a.name ?? a.label ?? r.id;
  const extra = Object.entries(a)
    .filter(([k]) => k !== "name" && k !== "label")
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");
  return `${n}. ${name} (ID: ${r.id})${extra ? ` — ${extra}` : ""}`;
}

function findPicture(resource: JsonApiResource, included: JsonApiResource[]): string | null {
  const rel = resource.relationships?.pictures;
  if (!rel) return null;
  const picData = Array.isArray(rel.data) ? rel.data[0] : rel.data;
  if (!picData) return null;
  const pic = included.find((r) => r.type === picData.type && r.id === picData.id);
  return (pic?.attributes?.large as string) ?? (pic?.attributes?.small as string) ?? null;
}

export function text(t: string): ToolResult {
  return { content: [{ type: "text", text: t }] };
}
