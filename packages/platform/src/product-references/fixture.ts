import type { PagePotency, ProductReferenceProvider } from "./provider.js";

export type FixtureProduct = {
  name: string;
  url: string;
  potency?: PagePotency;
  fail?: boolean;
};

export type FixtureBrand = {
  brand: string;
  products?: FixtureProduct[];
  fail?: boolean;
  badInput?: boolean;
};

function sameLabel(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

export function fixtureProductReference(brands: FixtureBrand[]): ProductReferenceProvider {
  return {
    async loadBrandPage(brand) {
      const found = brands.find((item) => sameLabel(item.brand, brand));
      if (!found) return { status: "miss" };
      if (found.badInput) return { status: "bad_input" };
      if (found.fail) throw new Error("product reference page load failed");
      return {
        status: "hit",
        value: (found.products ?? []).map((product) => ({ name: product.name, url: product.url })),
      };
    },
    async loadProductPage(product) {
      const found = brands.find((item) => sameLabel(item.brand, product.brand));
      const listed = found?.products?.find((item) => item.url === product.url);
      if (!listed) return { status: "miss" };
      if (listed.fail) throw new Error("product reference page load failed");
      return { status: "hit", value: listed.potency ?? {} };
    },
  };
}

export const PINK_RHINO_REFERENCE_URL = "https://hibuddy.ca/product/c1125900830481db308349887ef8b7c6";

export function demoProductReference(): ProductReferenceProvider {
  return fixtureProductReference([
    {
      brand: "Pure Sunfarms",
      products: [
        {
          name: "Pink Rhino",
          url: PINK_RHINO_REFERENCE_URL,
          potency: { thc: { min: 28, max: 35 }, cbd: { min: 0, max: 10 } },
        },
      ],
    },
  ]);
}
