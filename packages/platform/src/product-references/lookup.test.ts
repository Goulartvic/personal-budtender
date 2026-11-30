import { describe, expect, it } from "vitest";
import { fixtureProductReference } from "./fixture.js";
import { lookupProductReference } from "./lookup.js";
import type { ProductReferenceProvider } from "./provider.js";

const PINK_RHINO_URL = "https://hibuddy.ca/product/c1125900830481db308349887ef8b7c6";
const PINK_KUSH_URL = "https://hibuddy.ca/product/pink-kush";
const RHINO_PREROLL_URL = "https://hibuddy.ca/product/pink-rhino-035";

function recording(provider: ProductReferenceProvider) {
  const calls: { kind: "brand" | "product"; brand: string; productName?: string; url?: string }[] = [];
  const wrapped: ProductReferenceProvider = {
    async loadBrandPage(brand) {
      calls.push({ kind: "brand", brand });
      return provider.loadBrandPage(brand);
    },
    async loadProductPage(product) {
      calls.push({ kind: "product", brand: product.brand, productName: product.productName, url: product.url });
      return provider.loadProductPage(product);
    },
  };
  return { provider: wrapped, calls };
}

describe("lookupProductReference", () => {
  it("fills THC 28–35% and CBD 0–10% from the one exact product page", async () => {
    const provider = fixtureProductReference([
      {
        brand: "Pure Sunfarms",
        products: [
          {
            name: "Pink Rhino",
            url: PINK_RHINO_URL,
            potency: { thc: { min: 28, max: 35 }, cbd: { min: 0, max: 10 } },
          },
        ],
      },
    ]);

    const result = await lookupProductReference(
      { brand: "  pure sunfarms ", productName: " pink rhino " },
      provider,
    );

    expect(result).toEqual({
      status: "hit",
      potency: {
        thc: { min: 28, max: 35, unit: "percent" },
        cbd: { min: 0, max: 10, unit: "percent" },
      },
      source: {
        kind: "product_reference",
        provider: "hibuddy",
        brand: "pure sunfarms",
        productName: "pink rhino",
        url: PINK_RHINO_URL,
        attribution: { text: "Data from hibuddy", url: "https://hibuddy.ca/" },
      },
    });
  });

  it("follows only that brand's product whose name matches exactly", async () => {
    const { provider, calls } = recording(
      fixtureProductReference([
        {
          brand: "Pure Sunfarms",
          products: [
            { name: "Pink Rhino", url: PINK_RHINO_URL, potency: { thc: { min: 28, max: 35 } } },
            { name: "Pink Rhino 0.35g", url: RHINO_PREROLL_URL, potency: { thc: { min: 20 } } },
            { name: "Pink Kush", url: PINK_KUSH_URL, potency: { thc: { min: 18, max: 24 } } },
          ],
        },
      ]),
    );

    const rhino = await lookupProductReference({ brand: "Pure Sunfarms", productName: "Pink Rhino" }, provider);
    const kush = await lookupProductReference({ brand: "Pure Sunfarms", productName: "Pink Kush" }, provider);
    const northwind = await lookupProductReference({ brand: "Northwind", productName: "Pink Kush" }, provider);

    expect(rhino).toMatchObject({ status: "hit", source: { url: PINK_RHINO_URL, productName: "Pink Rhino" } });
    expect(kush).toMatchObject({ status: "hit", source: { url: PINK_KUSH_URL, productName: "Pink Kush" } });
    expect(northwind).toEqual({ status: "miss" });
    expect(calls.filter((call) => call.kind === "brand").map((call) => call.brand)).toEqual([
      "Pure Sunfarms",
      "Pure Sunfarms",
      "Northwind",
    ]);
    expect(calls.filter((call) => call.kind === "product").map((call) => call.url)).toEqual([
      PINK_RHINO_URL,
      PINK_KUSH_URL,
    ]);
  });

  it("reads a single labelled number as min with no max", async () => {
    const provider = fixtureProductReference([
      {
        brand: "Pure Sunfarms",
        products: [{ name: "Pink Kush", url: PINK_KUSH_URL, potency: { thc: { min: 18 } } }],
      },
    ]);

    const result = await lookupProductReference({ brand: "Pure Sunfarms", productName: "Pink Kush" }, provider);

    expect(result).toMatchObject({
      status: "hit",
      potency: { thc: { min: 18, unit: "percent" } },
    });
    if (result.status === "hit") {
      expect(result.potency.thc).not.toHaveProperty("max");
      expect(result.potency).not.toHaveProperty("cbd");
    }
  });

  it("stays silent when the brand page, the name, or the potency is missing", async () => {
    const missingBrand = await lookupProductReference(
      { brand: "Harbour", productName: "Pink Kush" },
      fixtureProductReference([]),
    );
    const missingName = await lookupProductReference(
      { brand: "Pure Sunfarms", productName: "Pink Kush" },
      fixtureProductReference([
        {
          brand: "Pure Sunfarms",
          products: [{ name: "Pink Rhino", url: PINK_RHINO_URL, potency: { thc: { min: 28, max: 35 } } }],
        },
      ]),
    );
    const noPotency = await lookupProductReference(
      { brand: "Pure Sunfarms", productName: "Pink Kush" },
      fixtureProductReference([
        { brand: "Pure Sunfarms", products: [{ name: "Pink Kush", url: PINK_KUSH_URL, potency: {} }] },
      ]),
    );

    expect(missingBrand).toEqual({ status: "miss" });
    expect(missingName).toEqual({ status: "miss" });
    expect(noPotency).toEqual({ status: "miss" });
  });

  it("fills nothing when several products share the exact name", async () => {
    const { provider, calls } = recording(
      fixtureProductReference([
        {
          brand: "Pure Sunfarms",
          products: [
            { name: "Pink Rhino", url: PINK_RHINO_URL, potency: { thc: { min: 28, max: 35 } } },
            { name: " pink rhino ", url: "https://hibuddy.ca/product/pink-rhino-other", potency: { thc: { min: 10 } } },
          ],
        },
      ]),
    );

    const result = await lookupProductReference({ brand: "Pure Sunfarms", productName: "Pink Rhino" }, provider);

    expect(result).toEqual({ status: "miss" });
    expect(calls.map((call) => call.kind)).toEqual(["brand"]);
  });

  it("reports a failed page load and leaves no potency", async () => {
    const brandDown = await lookupProductReference(
      { brand: "Pure Sunfarms", productName: "Pink Rhino" },
      fixtureProductReference([{ brand: "Pure Sunfarms", fail: true }]),
    );
    const productDown = await lookupProductReference(
      { brand: "Pure Sunfarms", productName: "Pink Rhino" },
      fixtureProductReference([
        {
          brand: "Pure Sunfarms",
          products: [{ name: "Pink Rhino", url: PINK_RHINO_URL, fail: true }],
        },
      ]),
    );

    expect(brandDown).toEqual({ status: "unavailable" });
    expect(productDown).toEqual({ status: "unavailable" });
  });
});
