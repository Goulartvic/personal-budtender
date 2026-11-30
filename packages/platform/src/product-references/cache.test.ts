import { describe, expect, it } from "vitest";
import { cacheProductReferenceProvider } from "./cache.js";
import type { PageResult, ProductReferenceProvider } from "./provider.js";

const HOUR_MS = 60 * 60 * 1000;
const RHINO_URL = "https://hibuddy.ca/product/c1125900830481db308349887ef8b7c6";

function manualClock(start = 0) {
  let now = start;
  return {
    clock: { now: () => now },
    advance(ms: number) {
      now += ms;
    },
  };
}

function provider(handlers: {
  brand?: (brand: string) => Promise<PageResult<{ name: string; url: string }[]>>;
  product?: (product: { brand: string; productName: string; url: string }) => Promise<PageResult<{ thc?: { min: number; max?: number }; cbd?: { min: number; max?: number } }>>;
}) {
  const brands: string[] = [];
  const products: { brand: string; productName: string }[] = [];
  const inner: ProductReferenceProvider = {
    async loadBrandPage(brand) {
      brands.push(brand);
      return handlers.brand ? handlers.brand(brand) : { status: "miss" };
    },
    async loadProductPage(product) {
      products.push({ brand: product.brand, productName: product.productName });
      return handlers.product ? handlers.product(product) : { status: "miss" };
    },
  };
  return { inner, brands, products };
}

describe("cacheProductReferenceProvider", () => {
  it("remembers a brand page for one hour by the trimmed brand", async () => {
    const { clock, advance } = manualClock(1_000);
    const { inner, brands } = provider({
      brand: async (brand) =>
        brand.trim().toLowerCase() === "harbour"
          ? { status: "miss" }
          : { status: "hit", value: [{ name: "Pink Rhino", url: RHINO_URL }] },
    });
    const cached = cacheProductReferenceProvider(inner, clock);

    const first = await cached.loadBrandPage("  Pure Sunfarms ");
    advance(HOUR_MS - 1);
    const again = await cached.loadBrandPage("pure sunfarms");
    const other = await cached.loadBrandPage("Harbour");
    advance(1);
    const expired = await cached.loadBrandPage("PURE SUNFARMS");

    expect(first).toEqual({ status: "hit", value: [{ name: "Pink Rhino", url: RHINO_URL }] });
    expect(again).toEqual(first);
    expect(other).toEqual({ status: "miss" });
    expect(expired).toEqual(first);
    expect(brands).toEqual(["  Pure Sunfarms ", "Harbour", "PURE SUNFARMS"]);
  });

  it("keeps a completed brand miss for one hour", async () => {
    const { clock } = manualClock();
    let calls = 0;
    const { inner } = provider({
      brand: async () => {
        calls += 1;
        return calls === 1 ? { status: "miss" } : { status: "hit", value: [{ name: "Pink Kush", url: "https://hibuddy.ca/product/pink-kush" }] };
      },
    });
    const cached = cacheProductReferenceProvider(inner, clock);

    expect(await cached.loadBrandPage("Northwind")).toEqual({ status: "miss" });
    expect(await cached.loadBrandPage(" northwind ")).toEqual({ status: "miss" });
    expect(calls).toBe(1);
  });

  it("remembers a product page for one hour by brand and product name, with or without potency", async () => {
    const { clock, advance } = manualClock(5_000);
    const { inner, products } = provider({
      product: async (product) => {
        if (product.productName.trim().toLowerCase() === "pink kush") return { status: "hit", value: {} };
        return { status: "hit", value: { thc: { min: 28, max: 35 }, cbd: { min: 0, max: 10 } } };
      },
    });
    const cached = cacheProductReferenceProvider(inner, clock);
    const rhino = { brand: "Pure Sunfarms", productName: "Pink Rhino", url: RHINO_URL };

    const filled = await cached.loadProductPage(rhino);
    const repeated = await cached.loadProductPage({
      brand: " pure sunfarms ",
      productName: " pink rhino ",
      url: "https://hibuddy.ca/product/ignored",
    });
    const empty = await cached.loadProductPage({
      brand: "Pure Sunfarms",
      productName: "Pink Kush",
      url: "https://hibuddy.ca/product/pink-kush",
    });
    advance(HOUR_MS);
    await cached.loadProductPage(rhino);

    expect(filled).toEqual({ status: "hit", value: { thc: { min: 28, max: 35 }, cbd: { min: 0, max: 10 } } });
    expect(repeated).toEqual(filled);
    expect(empty).toEqual({ status: "hit", value: {} });
    expect(products).toEqual([
      { brand: "Pure Sunfarms", productName: "Pink Rhino" },
      { brand: "Pure Sunfarms", productName: "Pink Kush" },
      { brand: "Pure Sunfarms", productName: "Pink Rhino" },
    ]);
  });

  it("does not remember a thrown page load or a bad-input result", async () => {
    const { clock } = manualClock();
    let brandCalls = 0;
    let productCalls = 0;
    const { inner } = provider({
      brand: async () => {
        brandCalls += 1;
        if (brandCalls === 1) throw new Error("brand page down");
        return { status: "miss" };
      },
      product: async () => {
        productCalls += 1;
        if (productCalls === 1) return { status: "bad_input" };
        return { status: "hit", value: { thc: { min: 28, max: 35 } } };
      },
    });
    const cached = cacheProductReferenceProvider(inner, clock);

    await expect(cached.loadBrandPage("Pure Sunfarms")).rejects.toThrow("brand page down");
    expect(await cached.loadBrandPage("Pure Sunfarms")).toEqual({ status: "miss" });
    expect(brandCalls).toBe(2);

    expect(
      await cached.loadProductPage({ brand: "Pure Sunfarms", productName: "Pink Rhino", url: RHINO_URL }),
    ).toEqual({ status: "bad_input" });
    expect(
      await cached.loadProductPage({ brand: "Pure Sunfarms", productName: "Pink Rhino", url: RHINO_URL }),
    ).toEqual({ status: "hit", value: { thc: { min: 28, max: 35 } } });
    expect(productCalls).toBe(2);
  });

  it("lets two turns in flight for the same key both reach the provider", async () => {
    const { clock } = manualClock();
    let calls = 0;
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { inner } = provider({
      brand: async () => {
        calls += 1;
        await gate;
        return { status: "miss" };
      },
    });
    const cached = cacheProductReferenceProvider(inner, clock);

    const pending = Promise.all([cached.loadBrandPage("Pure Sunfarms"), cached.loadBrandPage("pure sunfarms")]);
    await Promise.resolve();
    expect(calls).toBe(2);
    release();
    await expect(pending).resolves.toEqual([{ status: "miss" }, { status: "miss" }]);
  });
});
