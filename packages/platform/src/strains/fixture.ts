import type { EvidenceState, StrainDetail, StrainReferenceProvider, StrainSearchHit } from "./provider.js";

export type FixtureStrain = {
  slug: string;
  name: string;
  url?: string | null;
  thc?: { min?: number; max?: number };
  cbd?: { min?: number; max?: number };
  terpenes?: string[];
  aroma?: string;
  flavour?: string;
  type?: string;
  lineage?: string;
  effects?: string[];
  description?: string;
  evidence?: Partial<Record<string, EvidenceState>>;
};

function detailOf(record: FixtureStrain): StrainDetail {
  return {
    slug: record.slug,
    name: record.name,
    url: record.url ?? null,
    ...(record.thc ? { thc: record.thc } : {}),
    ...(record.cbd ? { cbd: record.cbd } : {}),
    ...(record.terpenes ? { terpenes: record.terpenes } : {}),
    ...(record.aroma !== undefined ? { aroma: record.aroma } : {}),
    ...(record.flavour !== undefined ? { flavour: record.flavour } : {}),
    ...(record.type !== undefined ? { type: record.type } : {}),
    ...(record.lineage !== undefined ? { lineage: record.lineage } : {}),
    ...(record.effects ? { effects: record.effects } : {}),
    ...(record.description !== undefined ? { description: record.description } : {}),
    evidence: record.evidence ?? {},
  };
}

function hitOf(record: FixtureStrain): StrainSearchHit {
  return { slug: record.slug, name: record.name, url: record.url ?? null };
}

export function fixtureStrainReference(
  records: FixtureStrain[],
  behavior: { failSearch?: boolean; failDetail?: boolean } = {},
): StrainReferenceProvider {
  return {
    async searchStrains() {
      if (behavior.failSearch) throw new Error("strain reference lookup failed");
      if (records.length === 0) return { status: "miss" };
      return { status: "hit", value: records.map(hitOf) };
    },
    async loadStrain(slug) {
      if (behavior.failDetail) throw new Error("strain reference lookup failed");
      const found = records.find((record) => record.slug === slug);
      if (!found) return { status: "miss" };
      return { status: "hit", value: detailOf(found) };
    },
  };
}
