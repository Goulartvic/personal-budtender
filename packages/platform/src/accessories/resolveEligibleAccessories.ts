import type { Product } from "../catalog/product.js";
import fits from "./fits.json" with { type: "json" };

export type AccessoryStrength = "required" | "recommended" | "optional";

export type EligibleAccessory = {
  product: Product;
  strength: AccessoryStrength;
};

type Fit = {
  kind: string;
  accessoryKind: string;
  strength: AccessoryStrength;
  check?: string;
};

const STRENGTH_RANK: Record<AccessoryStrength, number> = {
  required: 3,
  recommended: 2,
  optional: 1,
};

const ASK_PHRASES = [
  "what else",
  "anything else",
  "what do i need",
  "what will i need",
  "need to use",
  "accessory",
];

const fitRows = fits as Fit[];

function messageAsks(message: string): boolean {
  const lower = message.toLowerCase();
  if (ASK_PHRASES.some((phrase) => lower.includes(phrase))) return true;
  const tokens = new Set(
    lower
      .replace(/-/g, " ")
      .split(/\s+/)
      .map((token) => token.replace(/[^a-z0-9]+/g, ""))
      .filter((token) => token.length > 0),
  );
  const kinds = new Set(fitRows.map((fit) => fit.accessoryKind));
  for (const kind of kinds) {
    const parts = kind.split("_").filter((part) => part.length > 0);
    if (parts.every((part) => tokens.has(part))) return true;
  }
  return false;
}

function resolvedKind(product: Product): string | undefined {
  if (product.category === "accessory") return undefined;
  if (product.format === "hash" && product.dabable !== true) return "hash";
  if (product.category === "concentrate" || product.dabable === true) return "dabable";
  if (product.category === "pre_roll" || product.format === "infused_pre_roll") return "pre_roll";
  if (product.category === "flower") return "flower";
  if (product.format === "cartridge") return "cartridge";
  if (product.format === "disposable") return "disposable";
  if (product.category === "oil" || product.format === "tincture") return "oil";
  return undefined;
}

function connectionsMatch(product: Product, accessory: Product): boolean {
  return (
    product.connection !== undefined &&
    accessory.connection !== undefined &&
    product.connection === accessory.connection
  );
}

function checkPasses(check: string | undefined, product: Product, accessory: Product): boolean {
  if (check === undefined) return true;
  if (check === "connection") return connectionsMatch(product, accessory);
  if (check === "rechargeable") return product.rechargeable === true && connectionsMatch(product, accessory);
  if (check === "includesDosingDevice") return product.includesDosingDevice !== true;
  if (check === "concentrateCompatible") return accessory.concentrateCompatible === true;
  return false;
}

export function resolveEligibleAccessories(input: {
  products: Product[];
  catalog: Product[];
  latestUserMessage: string;
}): EligibleAccessory[] {
  const landedIds = new Set(input.products.map((product) => product.id));
  const asking = messageAsks(input.latestUserMessage);
  const chosen = new Map<string, { product: Product; strength: AccessoryStrength; index: number }>();

  for (const product of input.products) {
    const kind = resolvedKind(product);
    if (!kind) continue;
    for (const row of fitRows) {
      if (row.kind !== kind) continue;
      if (row.strength !== "required" && !asking) continue;
      for (let index = 0; index < input.catalog.length; index += 1) {
        const accessory = input.catalog[index];
        if (accessory.category !== "accessory" || !accessory.accessoryKind) continue;
        if (accessory.accessoryKind !== row.accessoryKind) continue;
        if (landedIds.has(accessory.id)) continue;
        if (!checkPasses(row.check, product, accessory)) continue;
        const existing = chosen.get(accessory.id);
        if (!existing) {
          chosen.set(accessory.id, { product: accessory, strength: row.strength, index });
          continue;
        }
        if (STRENGTH_RANK[row.strength] > STRENGTH_RANK[existing.strength]) existing.strength = row.strength;
      }
    }
  }

  const ranked = [...chosen.values()];
  const tier = (strength: AccessoryStrength) =>
    ranked.filter((item) => item.strength === strength).sort((left, right) => left.index - right.index);

  const selected = tier("required");
  for (const item of [...tier("recommended"), ...tier("optional")]) {
    if (selected.length >= 4) break;
    selected.push(item);
  }
  return selected.map(({ product, strength }) => ({ product, strength }));
}
