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

const SMALL_ORDINALS = [
  "",
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
  "eleventh",
  "twelfth",
  "thirteenth",
  "fourteenth",
  "fifteenth",
  "sixteenth",
  "seventeenth",
  "eighteenth",
  "nineteenth",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const TENS_ORDINAL = [
  "",
  "",
  "twentieth",
  "thirtieth",
  "fortieth",
  "fiftieth",
  "sixtieth",
  "seventieth",
  "eightieth",
  "ninetieth",
];

function ordinalWord(index: number): string {
  if (index === 100) return "hundredth";
  if (index < 20) return SMALL_ORDINALS[index] ?? "";
  const tens = Math.floor(index / 10);
  const ones = index % 10;
  if (ones === 0) return TENS_ORDINAL[tens] ?? "";
  return `${TENS[tens]}-${SMALL_ORDINALS[ones]}`;
}

const ORDINALS = Array.from({ length: 100 }, (_, offset) => ordinalWord(offset + 1));

type Pointer = { hit: string } | { miss: true };

function slashKey(url: string): string {
  return url.replace(/\/$/, "");
}

function urlPointers(message: string, records: StrainSearchHit[]): Pointer[] {
  const found = [...message.matchAll(/https?:\/\/[^\s]+/gi)].map((match) =>
    match[0].replace(/[)\].,!?;:'"]+$/g, ""),
  );
  return found.map((raw) => {
    const key = slashKey(raw);
    const hit = records.find((record) => record.url !== null && slashKey(record.url) === key);
    return hit ? { hit: hit.slug } : { miss: true };
  });
}

function slugPointers(message: string, records: StrainSearchHit[]): Pointer[] {
  const bySlug = new Map(records.map((record) => [record.slug.toLowerCase(), record.slug]));
  const pointers: Pointer[] = [];
  const hyphenated = message.match(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g) ?? [];
  for (const token of hyphenated) {
    const slug = bySlug.get(token.toLowerCase());
    if (slug) pointers.push({ hit: slug });
  }
  const bare = message.replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g, " ");
  for (const word of bare.match(/[A-Za-z0-9]+/g) ?? []) {
    const slug = bySlug.get(word.toLowerCase());
    if (!slug || slug.includes("-")) continue;
    pointers.push({ hit: slug });
  }
  return pointers;
}

function wordOrdinals(message: string, records: StrainSearchHit[]): Pointer[] {
  const pattern = new RegExp(`\\bthe\\s+(${ORDINALS.join("|")})\\s+one(?:['’]s)?\\b`, "gi");
  const pointers: Pointer[] = [];
  for (const match of message.matchAll(pattern)) {
    const index = ORDINALS.indexOf(match[1].toLowerCase()) + 1;
    if (index >= 1 && index <= records.length) pointers.push({ hit: records[index - 1].slug });
    else pointers.push({ miss: true });
  }
  return pointers;
}

const SIZE_UNIT = /^(g|grams?|ml|millilitres?|each)$/i;

function numberOrdinals(message: string, records: StrainSearchHit[]): Pointer[] {
  const pointers: Pointer[] = [];
  const pattern = /(?:^|[^A-Za-z0-9#.])(\d+)(?![A-Za-z0-9.])/g;
  for (const match of message.matchAll(pattern)) {
    const token = match[1];
    if (!/^[1-9]\d*$/.test(token)) continue;
    const start = (match.index ?? 0) + match[0].length - token.length;
    const unit = message.slice(start + token.length).match(/^\s*([A-Za-z]+)/);
    if (unit && SIZE_UNIT.test(unit[1])) continue;
    if (/[A-Za-z]\s*$/.test(message.slice(0, start))) continue;
    const index = Number(token);
    if (index <= records.length) pointers.push({ hit: records[index - 1].slug });
    else pointers.push({ miss: true });
  }
  return pointers;
}

function pointersIn(message: string, records: StrainSearchHit[]): Pointer[] {
  const urls = urlPointers(message, records);
  const plain = message.replace(/https?:\/\/[^\s]+/gi, " ");
  const words = wordOrdinals(plain, records);
  const withoutOrdinals = plain.replace(
    new RegExp(`\\bthe\\s+(?:${ORDINALS.join("|")})\\s+one(?:['’]s)?\\b`, "gi"),
    " ",
  );
  const slugs = slugPointers(withoutOrdinals, records);
  const prose = withoutOrdinals.replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g, " ");
  return [...urls, ...slugs, ...words, ...numberOrdinals(prose, records)];
}

function pointedRecord(messages: readonly string[], records: StrainSearchHit[]): StrainSearchHit | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const pointers = pointersIn(messages[index], records);
    const [only] = pointers;
    if (!only) continue;
    if (pointers.length === 1 && "hit" in only) {
      const slug = only.hit;
      return records.find((record) => record.slug === slug);
    }
    return undefined;
  }
  return undefined;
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

async function loadConfirmed(hit: StrainSearchHit, provider: StrainReferenceProvider): Promise<StrainMatch> {
  let detail;
  try {
    detail = await provider.loadStrain(hit.slug);
  } catch {
    return { status: "unavailable" };
  }
  if (detail.status !== "hit") return { status: "none" };
  return { status: "confirmed", record: confirmedRecord(detail.value, hit) };
}

export async function matchStrain(
  strainName: string,
  provider: StrainReferenceProvider,
  messages: readonly string[] = [],
): Promise<StrainMatch> {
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
    const picked = pointedRecord(messages, matches);
    if (!picked) {
      return {
        status: "possible",
        records: matches.map((hit) => ({ slug: hit.slug, strainName: hit.name, url: hit.url })),
      };
    }
    return loadConfirmed(picked, provider);
  }

  return loadConfirmed(matches[0], provider);
}
