import type { Product } from "./product.js";

function strainKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function selectOffers(product: Product, catalog: Product[]) {
  const key = product.strainName === undefined ? "" : strainKey(product.strainName);
  const sameStrain =
    key === ""
      ? []
      : catalog.filter(
          (other) =>
            other.id !== product.id && other.strainName !== undefined && strainKey(other.strainName) === key,
        );
  const taken = new Set(sameStrain.map((other) => other.id));
  const alsoLike = catalog.filter(
    (other) => other.id !== product.id && !taken.has(other.id) && other.category === product.category,
  );
  return { sameStrain, alsoLike };
}
