export type EvidenceState = "supported" | "reported" | "disputed" | "insufficient_data";

export type StrainPotency = {
  min?: number;
  max?: number;
};

export type StrainSearchHit = {
  slug: string;
  name: string;
  url: string | null;
};

export type StrainDetail = {
  slug: string;
  name: string;
  url: string | null;
  thc?: StrainPotency;
  cbd?: StrainPotency;
  terpenes?: string[];
  aroma?: string;
  flavour?: string;
  type?: string;
  lineage?: string;
  effects?: string[];
  description?: string;
  evidence: Partial<Record<string, EvidenceState>>;
};

export type StrainLookup<T> = { status: "hit"; value: T } | { status: "miss" } | { status: "bad_input" };

export type StrainReferenceProvider = {
  searchStrains(query: string): Promise<StrainLookup<StrainSearchHit[]>>;
  loadStrain(slug: string): Promise<StrainLookup<StrainDetail>>;
};

export type StrainReferenceSource = {
  kind: "strain_reference";
  provider: "strainapi";
  slug: string;
  strainName: string;
  url: string | null;
  match: "confirmed" | "possible";
  evidence: Partial<
    Record<"thc" | "cbd" | "terpenes" | "aroma" | "flavour" | "type" | "lineage", EvidenceState>
  >;
  attribution: { text: "Data provided by StrainAPI"; url: "https://www.strainapi.com/" };
};
