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
    expect(ids(searchCatalog(products, { query: "blue dream" }))).toEqual([
      "blue-dream-35",
      "blue-dream-5pack",
    ]);
    expect(ids(searchCatalog(products, { query: "CARYOPHYLLENE" }))).toEqual(["pink-kush-35"]);
    expect(ids(searchCatalog(products, { query: "blueberry" }))).toEqual([
      "blue-dream-35",
      "blue-dream-5pack",
    ]);
    expect(ids(searchCatalog(products, { query: "gg4" }))).toEqual(["moon-glue"]);
    expect(ids(searchCatalog(products, { query: "pure sunfarms" }))).toEqual(["pink-rhino-35"]);
    expect(searchCatalog(products, { query: "not-a-product" })).toEqual([]);
  });

  it("matches category and labelled type exactly", () => {
    expect(ids(searchCatalog(products, { category: "pre_roll" }))).toEqual([
      "blue-dream-5pack",
      "pink-kush-preroll",
    ]);
    expect(ids(searchCatalog(products, { labelledType: "sativa" }))).toEqual(["citrus-spark"]);
    expect(searchCatalog(products, { category: "flower", labelledType: "indica" }).map((product) => product.id)).toEqual([
      "pink-kush-35",
    ]);
  });

  it("bounds price and matches nothing when the range is reversed", () => {
    expect(ids(searchCatalog(products, { minPriceCents: 4000, maxPriceCents: 4200 }))).toEqual([
      "moon-glue",
      "citrus-spark",
    ]);
    expect(searchCatalog(products, { minPriceCents: 5000, maxPriceCents: 1000 })).toEqual([]);
  });

  it("matches size as an amount and unit pair and ignores count", () => {
    expect(ids(searchCatalog(products, { sizeAmount: 3.5, sizeUnit: "g" }))).toEqual([
      "blue-dream-35",
      "pink-kush-35",
      "moon-glue",
      "pink-rhino-35",
    ]);
    expect(searchCatalog(products, { sizeAmount: 3.5 })).toEqual([]);
    expect(ids(searchCatalog(products, { count: 99 }))).toEqual(ids(products));
  });
});
