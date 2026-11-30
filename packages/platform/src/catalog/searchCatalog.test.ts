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

  it("follows the original nine with the fifteen accessory-fit products", () => {
    expect(ids(products)).toEqual([
      "blue-dream-35",
      "blue-dream-5pack",
      "pink-kush-35",
      "pink-kush-preroll",
      "moon-glue",
      "night-chocolate",
      "citrus-spark",
      "sparkling-berry",
      "pink-rhino-35",
      "kiln-hash",
      "melt-ice-hash",
      "slab-shatter",
      "cartridge-510",
      "usb-c-disposable",
      "solo-disposable",
      "cask-oil",
      "wick-lighter",
      "beaker-bong",
      "clip-lighter",
      "straight-bong",
      "battery-510",
      "pod-battery",
      "usb-c-cable",
      "oral-syringe",
    ]);
    expect(products.find((product) => product.id === "citrus-spark")).not.toHaveProperty("format");
    expect(products.slice(9)).toEqual([
      {
        id: "kiln-hash",
        name: "Kiln Hash",
        brand: "Harbour",
        category: "concentrate",
        format: "hash",
        size: { amount: 1, unit: "g" },
        priceCents: 2400,
      },
      {
        id: "melt-ice-hash",
        name: "Melt Ice Hash",
        brand: "Northwind",
        category: "concentrate",
        format: "ice_hash",
        dabable: true,
        size: { amount: 1, unit: "g" },
        priceCents: 5200,
      },
      {
        id: "slab-shatter",
        name: "Slab Shatter",
        brand: "Cedar Co",
        category: "concentrate",
        format: "shatter",
        size: { amount: 1, unit: "g" },
        priceCents: 3000,
      },
      {
        id: "cartridge-510",
        name: "510 Cartridge",
        brand: "Harbour",
        category: "vape",
        format: "cartridge",
        connection: "510",
        size: { amount: 1, unit: "g" },
        priceCents: 4500,
      },
      {
        id: "usb-c-disposable",
        name: "USB-C Disposable",
        brand: "Cedar Co",
        category: "vape",
        format: "disposable",
        rechargeable: true,
        connection: "usb_c",
        size: { amount: 1, unit: "g" },
        priceCents: 3700,
      },
      {
        id: "solo-disposable",
        name: "Solo Disposable",
        brand: "Northwind",
        category: "vape",
        format: "disposable",
        rechargeable: false,
        size: { amount: 1, unit: "g" },
        priceCents: 3300,
      },
      {
        id: "cask-oil",
        name: "Cask Oil",
        brand: "Harbour",
        category: "oil",
        includesDosingDevice: true,
        size: { amount: 30, unit: "ml" },
        priceCents: 4600,
      },
      {
        id: "wick-lighter",
        name: "Wick Lighter",
        brand: "Northwind",
        category: "accessory",
        accessoryKind: "lighter",
        size: { amount: 1, unit: "each" },
        priceCents: 900,
      },
      {
        id: "beaker-bong",
        name: "Beaker Bong",
        brand: "Cedar Co",
        category: "accessory",
        accessoryKind: "bong",
        concentrateCompatible: true,
        size: { amount: 1, unit: "each" },
        priceCents: 8900,
      },
      {
        id: "clip-lighter",
        name: "Clip Lighter",
        brand: "Cedar Co",
        category: "accessory",
        accessoryKind: "lighter",
        size: { amount: 1, unit: "each" },
        priceCents: 500,
      },
      {
        id: "straight-bong",
        name: "Straight Bong",
        brand: "Harbour",
        category: "accessory",
        accessoryKind: "bong",
        size: { amount: 1, unit: "each" },
        priceCents: 7200,
      },
      {
        id: "battery-510",
        name: "510 Battery",
        brand: "Northwind",
        category: "accessory",
        accessoryKind: "battery",
        connection: "510",
        size: { amount: 1, unit: "each" },
        priceCents: 1600,
      },
      {
        id: "pod-battery",
        name: "Pod Battery",
        brand: "Cedar Co",
        category: "accessory",
        accessoryKind: "battery",
        connection: "pod",
        size: { amount: 1, unit: "each" },
        priceCents: 2200,
      },
      {
        id: "usb-c-cable",
        name: "USB-C Cable",
        brand: "Harbour",
        category: "accessory",
        accessoryKind: "charging_cable",
        connection: "usb_c",
        size: { amount: 1, unit: "each" },
        priceCents: 1100,
      },
      {
        id: "oral-syringe",
        name: "Oral Syringe",
        brand: "Cedar Co",
        category: "accessory",
        accessoryKind: "oral_syringe",
        size: { amount: 1, unit: "each" },
        priceCents: 300,
      },
    ]);
  });

  it("matches size as an amount and unit pair and ignores count", () => {
    expect(ids(searchCatalog(products, { sizeAmount: 3.5, sizeUnit: "g" }))).toEqual([
      "blue-dream-35",
      "pink-kush-35",
      "moon-glue",
      "pink-rhino-35",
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
