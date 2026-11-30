import { normalizeStrainName } from "./normalize.js";
import type { EvidenceState, StrainDetail, StrainReferenceProvider, StrainSearchHit } from "./provider.js";

export type SayableEvidence = Exclude<EvidenceState, "insufficient_data">;

export type StrainCandidate = {
  slug: string;
  strainName: string;
  url: string | null;
};

export type ConfirmedStrain = {
  slug: string;
  strainName: string;
  url: string | null;
  thc?: { min?: number; max?: number; evidence: SayableEvidence };
  cbd?: { min?: number; max?: number; evidence: SayableEvidence };
  terpenes?: { names: string[]; evidence: SayableEvidence };
  aroma?: { text: string; evidence: SayableEvidence };
  flavour?: { text: string; evidence: SayableEvidence };
  type?: { text: string; evidence: SayableEvidence };
  lineage?: { text: string; evidence: SayableEvidence };
};

export type StrainMatch =
  | { status: "confirmed"; record: ConfirmedStrain }
  | { status: "possible"; records: StrainCandidate[] }
  | { status: "none" }
  | { status: "unavailable" };

const SLUG_MAX = 200;

function usableSlug(slug: string): string | undefined {
  const trimmed = slug.trim();
  if (!trimmed || trimmed.length > SLUG_MAX) return undefined;
  return trimmed;
}

function usableUrl(url: string | null | undefined): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function deduped(hits: StrainSearchHit[]): StrainSearchHit[] {
  const seen = new Set<string>();
  const records: StrainSearchHit[] = [];
  for (const hit of hits) {
    const slug = usableSlug(hit.slug);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    records.push({ slug, name: hit.name, url: usableUrl(hit.url) });
  }
  return records;
}

function sayableEvidence(evidence: StrainDetail["evidence"], key: string): SayableEvidence | undefined {
  const state = evidence[key];
  if (state === "supported" || state === "reported" || state === "disputed") return state;
  return undefined;
}

function sayablePotency(
  value: { min?: number; max?: number } | undefined,
  evidence: SayableEvidence | undefined,
): { min?: number; max?: number; evidence: SayableEvidence } | undefined {
  if (!value || !evidence) return undefined;
  if (value.min === undefined && value.max === undefined) return undefined;
  const potency: { min?: number; max?: number; evidence: SayableEvidence } = { evidence };
  if (value.min !== undefined) potency.min = value.min;
  if (value.max !== undefined) potency.max = value.max;
  return potency;
}

function sayableNames(
  names: string[] | undefined,
  evidence: SayableEvidence | undefined,
): { names: string[]; evidence: SayableEvidence } | undefined {
  if (!evidence) return undefined;
  const cleaned = (names ?? []).map((name) => name.trim()).filter((name) => name.length > 0);
  if (cleaned.length === 0) return undefined;
  return { names: cleaned, evidence };
}

function sayableText(
  value: string | undefined,
  evidence: SayableEvidence | undefined,
): { text: string; evidence: SayableEvidence } | undefined {
  if (!evidence) return undefined;
  const text = value?.trim();
  if (!text) return undefined;
  return { text, evidence };
}

function confirmedRecord(detail: StrainDetail, fallback: StrainSearchHit): ConfirmedStrain {
  const slug = usableSlug(detail.slug) ?? fallback.slug;
  const strainName = detail.name.trim() || fallback.name;
  const record: ConfirmedStrain = {
    slug,
    strainName,
    url: usableUrl(detail.url) ?? fallback.url,
  };
  const thc = sayablePotency(detail.thc, sayableEvidence(detail.evidence, "thc"));
  const cbd = sayablePotency(detail.cbd, sayableEvidence(detail.evidence, "cbd"));
  const terpenes = sayableNames(detail.terpenes, sayableEvidence(detail.evidence, "terpenes"));
  const aroma = sayableText(detail.aroma, sayableEvidence(detail.evidence, "aroma"));
  const flavour = sayableText(detail.flavour, sayableEvidence(detail.evidence, "flavour"));
  const type = sayableText(detail.type, sayableEvidence(detail.evidence, "type"));
  const lineage = sayableText(detail.lineage, sayableEvidence(detail.evidence, "lineage"));
  if (thc) record.thc = thc;
  if (cbd) record.cbd = cbd;
  if (terpenes) record.terpenes = terpenes;
  if (aroma) record.aroma = aroma;
  if (flavour) record.flavour = flavour;
  if (type) record.type = type;
  if (lineage) record.lineage = lineage;
  return record;
}

export async function matchStrain(strainName: string, provider: StrainReferenceProvider): Promise<StrainMatch> {
  let search;
  try {
    search = await provider.searchStrains(strainName);
  } catch {
    return { status: "unavailable" };
  }
  if (search.status !== "hit") return { status: "none" };

  const wanted = normalizeStrainName(strainName);
  if (!wanted) return { status: "none" };

  const matches = deduped(search.value)
    .filter((hit) => normalizeStrainName(hit.name) === wanted)
    .sort((left, right) => (left.slug < right.slug ? -1 : left.slug > right.slug ? 1 : 0));
  if (matches.length === 0) return { status: "none" };
  if (matches.length > 1) {
    return {
      status: "possible",
      records: matches.map((hit) => ({ slug: hit.slug, strainName: hit.name, url: hit.url })),
    };
  }

  const hit = matches[0];
  let detail;
  try {
    detail = await provider.loadStrain(hit.slug);
  } catch {
    return { status: "unavailable" };
  }
  if (detail.status !== "hit") return { status: "none" };
  return { status: "confirmed", record: confirmedRecord(detail.value, hit) };
}
