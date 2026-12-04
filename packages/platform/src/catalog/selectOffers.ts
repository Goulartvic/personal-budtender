import { normalizeStrainName } from "../strains/normalize.js";
import type { Product } from "./product.js";

export function selectOffers(product: Product, catalog: Product[]) {
  const key = product.strainName === undefined ? "" : normalizeStrainName(product.strainName);
  const sameStrain =
    key === ""
      ? []
      : catalog.filter(
          (other) =>
            other.id !== product.id &&
            other.strainName !== undefined &&
            normalizeStrainName(other.strainName) === key,
        );
  const taken = new Set(sameStrain.map((other) => other.id));
  const alsoLike = catalog.filter(
    (other) => other.id !== product.id && !taken.has(other.id) && other.category === product.category,
  );
  return { sameStrain, alsoLike };
}
