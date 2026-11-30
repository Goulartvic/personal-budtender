import { describe, expect, it } from "vitest";
import { loadFixture } from "./loadFixture.js";
import type { Product } from "./product.js";
import { selectOffers } from "./selectOffers.js";

const products = loadFixture().retailers[0].products;

function byId(id: string) {
  const product = products.find((item) => item.id === id);
  if (!product) throw new Error(`missing ${id}`);
  return product;
}

describe("selectOffers", () => {
  it("offers the other Blue Dream, then the other flowers, in catalog order", () => {
    const offers = selectOffers(byId("blue-dream-35"), products);

    expect(offers.sameStrain.map((product) => product.id)).toEqual(["blue-dream-5pack"]);
    expect(offers.alsoLike.map((product) => product.id)).toEqual([
      "pink-kush-35",
      "moon-glue",
      "pink-rhino-35",
    ]);
    expect(offers.sameStrain[0]).toBe(byId("blue-dream-5pack"));
    expect(offers.alsoLike[0]).toBe(byId("pink-kush-35"));
  });

  it("matches a strain name after case, whitespace, and punctuation, with the words in the same order", () => {
    const landed = sample({ id: "landed", category: "flower", name: "Moon Glue", strainName: "GG#4" });
    const across = sample({
      id: "across",
      category: "pre_roll",
      brand: "Harbour",
      name: "Not the strain",
      strainName: "GG4",
    });
    const spaced = sample({ id: "spaced", category: "vape", strainName: "  blue   dream " });
    const dream = sample({ id: "dream", category: "flower", strainName: "Blue Dream" });
    const reversed = sample({ id: "reversed", category: "flower", strainName: "Dream Blue" });
    const longer = sample({ id: "longer", category: "flower", strainName: "Blue Dream Muha" });

    const gg4 = selectOffers(landed, [reversed, landed, across]);
    expect(gg4.sameStrain.map((product) => product.id)).toEqual(["across"]);
    expect(gg4.alsoLike.map((product) => product.id)).toEqual(["reversed"]);

    const blue = selectOffers(dream, [spaced, reversed, longer, dream]);
    expect(blue.sameStrain.map((product) => product.id)).toEqual(["spaced"]);
    expect(blue.alsoLike.map((product) => product.id)).toEqual(["reversed", "longer"]);
  });

  it("pulls the Harbour Pink Kush pre-roll into the same strain and leaves it out of the other flowers", () => {
    const offers = selectOffers(byId("pink-kush-35"), products);

    expect(offers.sameStrain.map((product) => product.id)).toEqual(["pink-kush-preroll"]);
    expect(offers.alsoLike.map((product) => product.id)).toEqual([
      "blue-dream-35",
      "moon-glue",
      "pink-rhino-35",
    ]);
  });

  it("offers the other flowers only when the Product has no strain name", () => {
    const offers = selectOffers(byId("pink-rhino-35"), products);

    expect(offers.sameStrain).toEqual([]);
    expect(offers.alsoLike.map((product) => product.id)).toEqual([
      "blue-dream-35",
      "pink-kush-35",
      "moon-glue",
    ]);
  });

  it("returns two empty lists when nothing else shares the strain or the category", () => {
    const offers = selectOffers(byId("night-chocolate"), products);

    expect(offers.sameStrain).toEqual([]);
    expect(offers.alsoLike).toEqual([]);
  });

  it("keeps a same-strain Product out of the category list, with no cap, in catalog order", () => {
    const landed = sample({ id: "landed", category: "flower", strainName: "Blue Dream", priceCents: 100 });
    const twin = sample({ id: "twin", category: "flower", strainName: "Blue Dream", priceCents: 9000 });
    const laterCheap = sample({ id: "later", category: "flower", strainName: "Other", priceCents: 50 });
    const mid = sample({ id: "mid", category: "flower", strainName: "Other", priceCents: 40 });
    const fourth = sample({ id: "fourth", category: "flower", strainName: "Other", priceCents: 30 });
    const fifth = sample({ id: "fifth", category: "flower", strainName: "Other", priceCents: 20 });
    const lineageOnly = sample({
      id: "lineage",
      category: "flower",
      name: "Blue Dream",
      strainName: "Something Else",
      lineage: "Blue Dream",
    });

    const offers = selectOffers(landed, [laterCheap, twin, mid, landed, fourth, fifth, lineageOnly]);

    expect(offers.sameStrain.map((product) => product.id)).toEqual(["twin"]);
    expect(offers.alsoLike.map((product) => product.id)).toEqual([
      "later",
      "mid",
      "fourth",
      "fifth",
      "lineage",
    ]);
  });

  it("offers another accessory with the same category and leaves accessories off a flower", () => {
    const flower = sample({ id: "flower", category: "flower", strainName: "Blue Dream" });
    const lighter = sample({ id: "lighter", category: "accessory", name: "Wick Lighter" });
    const otherLighter = sample({ id: "clip", category: "accessory", name: "Clip Lighter" });
    const bong = sample({ id: "bong", category: "accessory", name: "Beaker Bong" });

    const fromFlower = selectOffers(flower, [flower, lighter, otherLighter, bong]);
    expect(fromFlower.sameStrain).toEqual([]);
    expect(fromFlower.alsoLike).toEqual([]);

    const fromLighter = selectOffers(lighter, [flower, lighter, bong, otherLighter]);
    expect(fromLighter.sameStrain).toEqual([]);
    expect(fromLighter.alsoLike.map((product) => product.id)).toEqual(["bong", "clip"]);
  });
});

function sample(fields: Pick<Product, "id" | "category"> & Partial<Product>): Product {
  return {
    name: "Sample",
    brand: "Cedar Co",
    size: { amount: 1, unit: "g" },
    priceCents: 1000,
    ...fields,
  };
}
