import { describe, expect, it } from "vitest";
import { loadFixture } from "./loadFixture.js";
import type { Product } from "./product.js";
import { searchCatalog } from "./searchCatalog.js";

const products = loadFixture().retailers[0].products;

function ids(found: Product[]) {
  return found.map((product) => product.id);
}

describe("searchCatalog", () => {
  it("returns the catalog in fixture order when no filters are set", () => {
    expect(ids(searchCatalog(products))).toEqual(ids(products));
    expect(searchCatalog(products)[0]).toBe(products[0]);
  });

  it("matches a query as a case-insensitive substring and skips a missing field", () => {
    expect(ids(searchCatalog(products, { query: "pink kush" }))).toEqual(["pink-kush-1g"]);
    expect(ids(searchCatalog(products, { query: "KUSH MINTS" }))).toEqual(["kush-mints-35"]);
    expect(ids(searchCatalog(products, { query: "wes' coast" }))).toEqual(["wes-coast-35"]);
    expect(ids(searchCatalog(products, { query: "charger" }))).toEqual(["feather-510-charger"]);
    expect(ids(searchCatalog(products, { query: "pure sunfarms" }))).toEqual(["pink-kush-1g"]);
    expect(searchCatalog(products, { query: "not-a-product" })).toEqual([]);
  });

  it("matches category exactly and leaves a missing labelled type unmatched", () => {
    expect(ids(searchCatalog(products, { category: "pre_roll" }))).toEqual([
      "sage-n-sour",
      "liquid-imagination-preroll",
    ]);
    expect(ids(searchCatalog(products, { category: "accessory" }))).toEqual([
      "ness-510-battery",
      "orange-510-battery",
      "feather-510-charger",
      "pax-era-battery",
    ]);
    expect(searchCatalog(products, { category: "flower", labelledType: "indica" })).toEqual([]);
  });

  it("bounds price and matches nothing when the range is reversed", () => {
    expect(ids(searchCatalog(products, { minPriceCents: 4400, maxPriceCents: 4500 }))).toEqual([
      "live-rosin-73u",
    ]);
    expect(searchCatalog(products, { minPriceCents: 5000, maxPriceCents: 1000 })).toEqual([]);
  });

  it("lists one real product for each shop category, then the accessories that can fit", () => {
    expect(ids(products)).toEqual([
      "pink-kush-1g",
      "kush-mints-35",
      "wes-coast-35",
      "sage-n-sour",
      "liquid-imagination-preroll",
      "rocket-fuel-510",
      "blood-orange-disposable",
      "afghan-black-hash",
      "live-rosin-73u",
      "sour-melon-berry",
      "blackberry-seltzer",
      "reign-drops",
      "relief-stick",
      "thc-capsules",
      "ness-510-battery",
      "orange-510-battery",
      "feather-510-charger",
      "pax-era-battery",
    ]);
    expect(products.find((product) => product.id === "kush-mints-35")).not.toHaveProperty("potency");
    expect(products.find((product) => product.id === "pink-kush-1g")).not.toHaveProperty("potency");
    expect(products.find((product) => product.id === "rocket-fuel-510")).toMatchObject({
      format: "cartridge",
      connection: "510",
    });
    expect(products.find((product) => product.id === "blood-orange-disposable")).toMatchObject({
      format: "disposable",
      rechargeable: false,
    });
    expect(products.find((product) => product.id === "afghan-black-hash")).toMatchObject({ format: "hash" });
    expect(products.find((product) => product.id === "afghan-black-hash")).not.toHaveProperty("dabable");
    expect(products.find((product) => product.id === "live-rosin-73u")?.dabable).toBe(true);
    expect(products.find((product) => product.id === "reign-drops")?.includesDosingDevice).toBe(true);
    expect(products.slice(14)).toEqual([
      {
        id: "ness-510-battery",
        name: "510 Thread Cartridge Battery",
        brand: "NESS",
        category: "accessory",
        accessoryKind: "battery",
        connection: "510",
        size: { amount: 1, unit: "each" },
        priceCents: 899,
      },
      {
        id: "orange-510-battery",
        name: "Orange 510 Thread Cartridge Battery",
        brand: "SHERBINSKIS",
        category: "accessory",
        accessoryKind: "battery",
        connection: "510",
        size: { amount: 1, unit: "each" },
        priceCents: 1040,
      },
      {
        id: "feather-510-charger",
        name: "510 Thread Cartridge Thread Battery Charger Black",
        brand: "FEATHER",
        category: "accessory",
        accessoryKind: "charger",
        connection: "510",
        size: { amount: 1, unit: "each" },
        priceCents: 1099,
      },
      {
        id: "pax-era-battery",
        name: "Pax Era Battery - Slate",
        brand: "PAX",
        category: "accessory",
        accessoryKind: "battery",
        connection: "era",
        size: { amount: 1, unit: "each" },
        priceCents: 450,
      },
    ]);
  });

  it("matches size as an amount and unit pair and ignores count", () => {
    expect(ids(searchCatalog(products, { sizeAmount: 3.5, sizeUnit: "g" }))).toEqual([
      "kush-mints-35",
      "wes-coast-35",
    ]);
    expect(() => searchCatalog(products, { sizeAmount: 3.5 })).toThrow(
      /sizeAmount and sizeUnit are a pair/,
    );
    expect(() => searchCatalog(products, { sizeUnit: "ml" })).toThrow(
      /sizeAmount and sizeUnit are a pair/,
    );
    expect(ids(searchCatalog(products, { count: 99 }))).toEqual(ids(products));
  });
});
