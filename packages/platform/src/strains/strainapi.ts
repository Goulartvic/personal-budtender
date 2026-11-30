import type { EvidenceState, StrainDetail, StrainPotency, StrainReferenceProvider, StrainSearchHit } from "./provider.js";

const BASE = "https://www.strainapi.com/wp-json/strainapi/v1";
const USER_AGENT = "Budtender/1 (Milestone 1 strain-reference lookup)";
const PAGE_CAP = 20;

const EVIDENCE_FIELDS: Record<string, string> = {
  thc: "thc",
  cbd: "cbd",
  terpenes: "terpenes",
  aroma: "aroma",
  flavor: "flavour",
  type: "type",
  genetics: "lineage",
};

type HttpResult = { status: "ok"; body: unknown } | { status: "bad_input" } | { status: "miss" };

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  return value as Record<string, unknown>;
}

function numberOrUndefined(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function textList(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function terpeneNames(value: unknown): string[] {
  const names: string[] = [];
  for (const item of textList(value)) {
    for (const part of item.split(",")) {
      const name = part.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

function prose(value: unknown): string | undefined {
  const parts = textList(value)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (parts.length === 0) return undefined;
  return parts.join(", ");
}

function potency(value: unknown): StrainPotency | undefined {
  const record = asRecord(value);
  if (!record) return undefined;
  const min = numberOrUndefined(record.min);
  const max = numberOrUndefined(record.max);
  const single = numberOrUndefined(record.value);
  if (min === undefined && max === undefined && single !== undefined) return { min: single };
  if (min === undefined && max === undefined) return undefined;
  const result: StrainPotency = {};
  if (min !== undefined) result.min = min;
  if (max !== undefined) result.max = max;
  return result;
}

function evidenceOf(value: unknown): StrainDetail["evidence"] {
  const source = asRecord(value);
  if (!source) return {};
  const evidence: StrainDetail["evidence"] = {};
  for (const [from, to] of Object.entries(EVIDENCE_FIELDS)) {
    const state = source[from];
    if (state === "supported" || state === "reported" || state === "disputed" || state === "insufficient_data") {
      evidence[to] = state as EvidenceState;
    }
  }
  return evidence;
}

function effectsOf(value: unknown): string[] | undefined {
  const record = asRecord(value);
  if (!record) return undefined;
  const names = [...textList(record.mental), ...textList(record.body)].map((item) => item.trim()).filter((item) => item);
  return names.length > 0 ? names : undefined;
}

function compactHit(value: unknown): StrainSearchHit | undefined {
  const record = asRecord(value);
  if (!record || typeof record.slug !== "string" || typeof record.name !== "string") return undefined;
  const slug = record.slug.trim();
  if (!slug || slug.length > 200) return undefined;
  const url = typeof record.url === "string" && record.url.trim() ? record.url.trim() : null;
  return { slug, name: record.name, url };
}

function hitsFrom(body: unknown): StrainSearchHit[] {
  const record = asRecord(body);
  const data = record?.data;
  if (!Array.isArray(data)) throw new Error("strain reference lookup failed");
  const hits: StrainSearchHit[] = [];
  for (const item of data) {
    const hit = compactHit(item);
    if (hit) hits.push(hit);
  }
  return hits;
}

function pageCount(body: unknown): number {
  const pagination = asRecord(asRecord(body)?.pagination);
  const total = pagination?.total_pages;
  if (typeof total !== "number" || !Number.isFinite(total) || total < 1) return 1;
  return Math.min(Math.floor(total), PAGE_CAP);
}

function detailFrom(body: unknown, requestedSlug: string): StrainDetail {
  const data = asRecord(asRecord(body)?.data);
  if (!data || typeof data.name !== "string") throw new Error("strain reference lookup failed");
  const slug = typeof data.slug === "string" && data.slug.trim() ? data.slug.trim() : requestedSlug;
  const detail: StrainDetail = {
    slug,
    name: data.name,
    url: typeof data.url === "string" && data.url.trim() ? data.url.trim() : null,
    evidence: evidenceOf(data.evidence),
  };
  const thc = potency(data.thc);
  const cbd = potency(data.cbd);
  const terpenes = terpeneNames(data.terpenes);
  const aroma = prose(data.aroma);
  const flavour = prose(data.flavor);
  const type = typeof data.type === "string" ? data.type : undefined;
  const lineage = typeof data.genetics === "string" ? data.genetics : undefined;
  const effects = effectsOf(data.effects);
  if (thc) detail.thc = thc;
  if (cbd) detail.cbd = cbd;
  if (terpenes.length > 0) detail.terpenes = terpenes;
  if (aroma) detail.aroma = aroma;
  if (flavour) detail.flavour = flavour;
  if (type) detail.type = type;
  if (lineage) detail.lineage = lineage;
  if (effects) detail.effects = effects;
  return detail;
}

async function getJson(url: string, fetchImpl: typeof fetch): Promise<HttpResult> {
  let response: Response;
  try {
    response = await fetchImpl(url, {
      headers: {
        accept: "application/json",
        "user-agent": USER_AGENT,
      },
    });
  } catch (error) {
    throw new Error("strain reference lookup failed", { cause: error });
  }
  if (response.status === 400) return { status: "bad_input" };
  if (response.status === 404) return { status: "miss" };
  if (!response.ok) throw new Error("strain reference lookup failed");
  try {
    return { status: "ok", body: await response.json() };
  } catch (error) {
    throw new Error("strain reference lookup failed", { cause: error });
  }
}

export function strainApiReference(fetchImpl: typeof fetch = fetch): StrainReferenceProvider {
  return {
    async searchStrains(query) {
      const trimmed = query.trim();
      if (trimmed.length < 2) return { status: "bad_input" };
      const hits: StrainSearchHit[] = [];
      const seen = new Set<string>();
      let pages = 1;
      for (let page = 1; page <= pages; page += 1) {
        const response = await getJson(
          `${BASE}/search?q=${encodeURIComponent(trimmed)}&per_page=100&page=${page}`,
          fetchImpl,
        );
        if (response.status === "bad_input") return response;
        if (response.status === "miss") break;
        if (page === 1) pages = pageCount(response.body);
        for (const hit of hitsFrom(response.body)) {
          if (seen.has(hit.slug)) continue;
          seen.add(hit.slug);
          hits.push(hit);
        }
      }
      if (hits.length === 0) return { status: "miss" };
      return { status: "hit", value: hits };
    },
    async loadStrain(slug) {
      const trimmed = slug.trim();
      if (!trimmed || trimmed.length > 200) return { status: "bad_input" };
      const response = await getJson(`${BASE}/strains/${encodeURIComponent(trimmed)}`, fetchImpl);
      if (response.status !== "ok") return response;
      return { status: "hit", value: detailFrom(response.body, trimmed) };
    },
  };
}
