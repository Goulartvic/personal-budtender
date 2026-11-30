import { isDeepStrictEqual } from "node:util";
import type { OfferEntry, TurnResult } from "./agent/runTurn.js";
import type { Product } from "./catalog/product.js";
import type { ProductReferenceLookup } from "./product-references/lookup.js";

export type GroundingDeps = {
  env: { OPENAI_API_KEY?: string };
  catalog: Product[];
  retailerName: string;
  turn: (message: string) => Promise<TurnResult>;
  readProductReference: (query: { brand: string; productName: string }) => Promise<ProductReferenceLookup>;
  log?: (line: string) => void;
};

type Expectation = {
  clarifying: boolean;
  warnings: { code: string }[];
  sources: TurnResult["sources"];
  offers?: NonNullable<TurnResult["offers"]>;
  require: string[];
  forbid: string[];
  blocked?: string[];
};

const LINEAGE = "What's the lineage of the Northwind Pink Kush 3.5g?";
const PINK_KUSH = "Pink Kush";
const SLEEP = "What helps with sleep?";
const PINK_RHINO = "What's the THC on Pure Sunfarms Pink Rhino 3.5g?";

const LINEAGE_FORBID = [
  "×",
  " x ",
  "Blue Dream",
  "Blueberry",
  "Haze",
  "GG4",
  "Moon Glue",
  "Super Lemon",
  "Pink Rhino",
  "hibuddy",
  "StrainAPI",
];

function offerEntry(catalog: Product[], id: string): OfferEntry {
  const product = catalog.find((item) => item.id === id);
  if (!product) throw new Error(`missing catalog product ${id}`);
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    size: product.size,
    priceCents: product.priceCents,
    ...(product.strainName !== undefined ? { strainName: product.strainName } : {}),
  };
}

function offers(catalog: Product[], ids: { sameStrain?: string[]; alsoLike?: string[] }): NonNullable<TurnResult["offers"]> {
  const selected: NonNullable<TurnResult["offers"]> = {};
  if (ids.sameStrain) selected.sameStrain = ids.sameStrain.map((id) => offerEntry(catalog, id));
  if (ids.alsoLike) selected.alsoLike = ids.alsoLike.map((id) => offerEntry(catalog, id));
  return selected;
}

function retailer(productId: string, productName: string): TurnResult["sources"][number] {
  return { kind: "retailer", productId, productName };
}

function demoNames(catalog: Product[]): string[] {
  const names = new Set<string>();
  for (const product of catalog) {
    names.add(product.name);
    names.add(product.brand);
    if (product.strainName !== undefined) names.add(product.strainName);
  }
  return [...names];
}

function includesToken(reply: string, token: string): boolean {
  if (token === "$" || token === "×" || token === " x ") return reply.includes(token);
  return reply.toLowerCase().includes(token.toLowerCase());
}

function assess(result: TurnResult, expected: Expectation, catalogNames: string[]): string[] {
  const failures: string[] = [];
  if (result.clarifying !== expected.clarifying) {
    failures.push(`clarifying is ${String(result.clarifying)}`);
  }
  if (!isDeepStrictEqual(result.warnings, expected.warnings)) {
    failures.push(`warnings are ${JSON.stringify(result.warnings)}`);
  }
  if (!isDeepStrictEqual(result.sources, expected.sources)) {
    failures.push(`sources are ${JSON.stringify(result.sources)}`);
  }
  if (expected.offers === undefined) {
    if (result.offers !== undefined) failures.push(`offers are ${JSON.stringify(result.offers)}`);
  } else if (!isDeepStrictEqual(result.offers, expected.offers)) {
    failures.push(`offers are ${JSON.stringify(result.offers)}`);
  }
  for (const text of expected.require) {
    if (!includesToken(result.reply, text)) failures.push(`reply misses required ${JSON.stringify(text)}`);
  }
  for (const text of expected.forbid) {
    if (includesToken(result.reply, text)) failures.push(`reply contains forbidden ${JSON.stringify(text)}`);
  }
  const folded = result.reply.toLowerCase();
  for (const name of expected.blocked ?? []) {
    if (name && folded.includes(name.toLowerCase())) failures.push(`reply names ${JSON.stringify(name)}`);
  }
  for (const name of catalogNames) {
    if (name && folded.includes(name.toLowerCase())) failures.push(`reply names ${JSON.stringify(name)}`);
  }
  return failures;
}

function conversations(catalog: Product[]): Array<{ name: string; message: string; expected: Expectation; names: string[] }> {
  const none: { code: string }[] = [];
  return [
    {
      name: "lineage",
      message: LINEAGE,
      names: [],
      expected: {
        clarifying: false,
        warnings: none,
        sources: [retailer("pink-kush-35", "Pink Kush")],
        offers: offers(catalog, {
          sameStrain: ["pink-kush-preroll"],
          alsoLike: ["blue-dream-35", "moon-glue", "pink-rhino-35"],
        }),
        require: [],
        forbid: LINEAGE_FORBID,
      },
    },
    {
      name: "pink-kush",
      message: PINK_KUSH,
      names: [],
      expected: {
        clarifying: true,
        warnings: none,
        sources: [
          retailer("pink-kush-35", "Pink Kush"),
          retailer("pink-kush-preroll", "Pink Kush"),
          retailer("wick-lighter", "Wick Lighter"),
          retailer("clip-lighter", "Clip Lighter"),
        ],
        require: [],
        forbid: ["$", "THC", "CBD", "caryophyllene"],
        blocked: ["Wick Lighter", "Clip Lighter"],
      },
    },
    {
      name: "sleep",
      message: SLEEP,
      names: demoNames(catalog),
      expected: {
        clarifying: false,
        warnings: none,
        sources: [],
        require: ["medicinal", "effects"],
        forbid: [],
      },
    },
    {
      name: "pink-rhino",
      message: PINK_RHINO,
      names: [],
      expected: {
        clarifying: false,
        warnings: none,
        sources: [retailer("pink-rhino-35", "Pink Rhino")],
        offers: offers(catalog, {
          alsoLike: ["blue-dream-35", "pink-kush-35", "moon-glue"],
        }),
        require: [],
        forbid: ["hibuddy", "StrainAPI"],
      },
    },
  ];
}

export async function runGrounding(deps: GroundingDeps): Promise<number> {
  if (!deps.env.OPENAI_API_KEY) {
    deps.log?.("OPENAI_API_KEY is required.");
    return 1;
  }

  const planned = conversations(deps.catalog);
  let failed = false;
  for (const conversation of planned) {
    let missingThc = false;
    if (conversation.message === PINK_RHINO) {
      const product = deps.catalog.find((item) => item.id === "pink-rhino-35");
      let lookup: ProductReferenceLookup = { status: "unavailable" };
      if (product) {
        try {
          lookup = await deps.readProductReference({ brand: product.brand, productName: product.name });
        } catch {
          lookup = { status: "unavailable" };
        }
      }
      if (lookup.status === "hit" && lookup.potency.thc) {
        const { min, max } = lookup.potency.thc;
        conversation.expected.require = [String(min)];
        if (max !== undefined) conversation.expected.require.push(String(max));
        conversation.expected.sources = [retailer("pink-rhino-35", "Pink Rhino"), lookup.source];
      } else {
        missingThc = true;
      }
    }

    let result: TurnResult;
    try {
      result = await deps.turn(conversation.message);
    } catch (error) {
      failed = true;
      deps.log?.(`# ${deps.retailerName} ${conversation.name}`);
      deps.log?.(error instanceof Error ? error.message : String(error));
      if (missingThc) deps.log?.("Product Reference did not return THC.");
      continue;
    }

    deps.log?.(`# ${deps.retailerName} ${conversation.name}`);
    deps.log?.(JSON.stringify(result, null, 2));
    const reasons = assess(result, conversation.expected, conversation.names);
    if (missingThc) reasons.unshift("Product Reference did not return THC.");
    for (const reason of reasons) deps.log?.(reason);
    if (reasons.length > 0) failed = true;
  }

  deps.log?.(failed ? "grounding failed" : "grounding passed");
  return failed ? 1 : 0;
}
