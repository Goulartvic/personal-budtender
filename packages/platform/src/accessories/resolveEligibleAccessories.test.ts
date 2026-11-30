import { describe, expect, it } from "vitest";
import { loadFixture } from "../catalog/loadFixture.js";
import type { Product } from "../catalog/product.js";
import { resolveEligibleAccessories } from "./resolveEligibleAccessories.js";

function cannabis(fields: {
  id: string;
  category: string;
  name?: string;
  brand?: string;
  format?: string;
  priceCents?: number;
  size?: Product["size"];
  connection?: string;
  rechargeable?: boolean;
  includesDosingDevice?: boolean;
  dabable?: boolean;
}): Product {
  return {
    name: fields.id,
    brand: "Harbour",
    priceCents: 1000,
    size: { amount: 1, unit: "g" },
    ...fields,
  };
}

function accessory(
  id: string,
  name: string,
  brand: string,
  accessoryKind: string,
  priceCents: number,
  extra: Partial<Product> = {},
): Product {
  return {
    id,
    name,
    brand,
    category: "accessory",
    size: { amount: 1, unit: "each" },
    priceCents,
    accessoryKind,
    ...extra,
  };
}

function marked(products: Product[], catalog: Product[], latestUserMessage: string) {
  return resolveEligibleAccessories({ products, catalog, latestUserMessage }).map((item) => ({
    id: item.product.id,
    strength: item.strength,
  }));
}

const preroll = cannabis({
  id: "pink-kush-preroll",
  name: "Pink Kush",
  brand: "Harbour",
  category: "pre_roll",
  priceCents: 1400,
});

const flower = cannabis({
  id: "blue-dream-35",
  name: "Blue Dream",
  brand: "Cedar Co",
  category: "flower",
  priceCents: 3200,
  size: { amount: 3.5, unit: "g" },
});

const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
const clip = accessory("clip-lighter", "Clip Lighter", "Cedar Co", "lighter", 500);
const ashtray = accessory("ashtray", "Ashtray", "Harbour", "ashtray", 700);
const incense = accessory("incense", "Incense", "Cedar Co", "incense", 400);

const demo = loadFixture().retailers[0].products;

function demoProduct(id: string): Product {
  const product = demo.find((item) => item.id === id);
  if (!product) throw new Error(`missing demo product ${id}`);
  return product;
}

describe("resolveEligibleAccessories", () => {
  describe("strength", () => {
    const catalog = [preroll, wick, ashtray, incense, clip];

    it("returns required fits in fixture order when the message does not ask", () => {
      expect(
        resolveEligibleAccessories({
          products: [preroll],
          catalog,
          latestUserMessage: "How much is the Harbour Pink Kush Pre-Roll 1 g?",
        }),
      ).toEqual([
        { product: wick, strength: "required" },
        { product: clip, strength: "required" },
      ]);
    });

    it("adds recommended and optional fits only when the message asks, and shares that decision", () => {
      const asked = [
        { id: "wick-lighter", strength: "required" },
        { id: "clip-lighter", strength: "required" },
        { id: "ashtray", strength: "recommended" },
        { id: "incense", strength: "optional" },
      ];
      for (const latestUserMessage of [
        "What else should I get?",
        "ANYTHING ELSE?",
        "What do I need with this?",
        "What will I need?",
        "What do I need to use it?",
        "Do you sell an accessory?",
      ]) {
        expect(marked([preroll], catalog, latestUserMessage)).toEqual(asked);
      }
    });

    it("treats a named kind as the same ask, in any word order, and ignores a partial word", () => {
      const asked = [
        { id: "wick-lighter", strength: "required" },
        { id: "clip-lighter", strength: "required" },
        { id: "ashtray", strength: "recommended" },
        { id: "incense", strength: "optional" },
      ];
      expect(marked([preroll], catalog, "Do you have a smell-proof container?")).toEqual(asked);
      expect(marked([preroll], catalog, "container that is smell proof")).toEqual(asked);
      expect(marked([preroll], catalog, "Got a lighter?")).toEqual(asked);
      expect(marked([preroll], catalog, "This looks enlightened")).toEqual([
        { id: "wick-lighter", strength: "required" },
        { id: "clip-lighter", strength: "required" },
      ]);
      expect(marked([preroll], catalog, "Do you have a container?")).toEqual([
        { id: "wick-lighter", strength: "required" },
        { id: "clip-lighter", strength: "required" },
      ]);
    });

    it("keeps one Accessory at the stronger strength when two Products demand it", () => {
      expect(marked([flower, preroll], [flower, preroll, wick], "what else do I need")).toEqual([
        { id: "wick-lighter", strength: "required" },
      ]);
      expect(marked([preroll, flower], [flower, preroll, wick], "what else do I need")).toEqual([
        { id: "wick-lighter", strength: "required" },
      ]);
      expect(marked([flower], [flower, wick], "what else")).toEqual([
        { id: "wick-lighter", strength: "optional" },
      ]);
    });
  });

  describe("the cap", () => {
    it("keeps every required match when there are more than four", () => {
      const lighters = [1, 2, 3, 4, 5].map((n) =>
        accessory(`lighter-${n}`, `Lighter ${n}`, "Northwind", "lighter", n * 100),
      );
      expect(marked([preroll], [preroll, ...lighters, ashtray], "what else")).toEqual([
        { id: "lighter-1", strength: "required" },
        { id: "lighter-2", strength: "required" },
        { id: "lighter-3", strength: "required" },
        { id: "lighter-4", strength: "required" },
        { id: "lighter-5", strength: "required" },
      ]);
    });

    it("fills recommended then optional only while the count is under 4, in fixture order", () => {
      const lighterA = accessory("lighter-a", "Lighter A", "Northwind", "lighter", 100);
      const lighterB = accessory("lighter-b", "Lighter B", "Cedar Co", "lighter", 200);
      const ashtrays = [1, 2, 3].map((n) => accessory(`ashtray-${n}`, `Ashtray ${n}`, "Harbour", "ashtray", n * 100));
      const incenses = [1, 2].map((n) => accessory(`incense-${n}`, `Incense ${n}`, "Cedar Co", "incense", n * 100));
      const catalog = [preroll, ashtrays[0], lighterA, incenses[0], ashtrays[1], lighterB, ashtrays[2], incenses[1]];

      expect(marked([preroll], catalog, "How much is it?")).toEqual([
        { id: "lighter-a", strength: "required" },
        { id: "lighter-b", strength: "required" },
      ]);
      expect(marked([preroll], catalog, "what else")).toEqual([
        { id: "lighter-a", strength: "required" },
        { id: "lighter-b", strength: "required" },
        { id: "ashtray-1", strength: "recommended" },
        { id: "ashtray-2", strength: "recommended" },
      ]);
    });

    it("does not move a named kind ahead of the cap", () => {
      const papers = accessory("papers", "Papers", "Cedar Co", "rolling_papers", 200);
      const tips = accessory("tips", "Tips", "Harbour", "rolling_tips", 150);
      const grinder = accessory("grinder", "Grinder", "Northwind", "grinder", 3000);
      const tray = accessory("tray", "Tray", "Harbour", "rolling_tray", 1800);
      const pack = accessory("pack", "Pack", "Cedar Co", "humidity_pack", 600);
      const catalog = [flower, papers, wick, tips, grinder, tray, pack];
      expect(marked([flower], catalog, "Do you have a humidity pack?")).toEqual([
        { id: "papers", strength: "optional" },
        { id: "wick-lighter", strength: "optional" },
        { id: "tips", strength: "optional" },
        { id: "grinder", strength: "optional" },
      ]);
    });
  });

  describe("kind order", () => {
    const pipe = accessory("pipe", "Pipe", "Harbour", "pipe", 2500);
    const dabTool = accessory("dab-tool", "Dab Tool", "Cedar Co", "dab_tool", 1200);
    const battery = accessory("battery-510", "510 Battery", "Northwind", "battery", 1600, { connection: "510" });
    const cable = accessory("usb-c-cable", "USB-C Cable", "Harbour", "charging_cable", 1100, { connection: "usb_c" });
    const syringe = accessory("oral-syringe", "Oral Syringe", "Cedar Co", "oral_syringe", 300);
    const shared = [pipe, dabTool, wick, battery, cable, syringe];

    it("gives plain hash the hash list even when the category is concentrate", () => {
      const kiln = cannabis({ id: "kiln-hash", category: "concentrate", format: "hash" });
      expect(marked([kiln], [kiln, ...shared], "what else")).toEqual([
        { id: "pipe", strength: "optional" },
        { id: "wick-lighter", strength: "optional" },
      ]);
    });

    it("gives a dabable hash and any other concentrate the concentrate list only", () => {
      const dabableHash = cannabis({ id: "dab-hash", category: "concentrate", format: "hash", dabable: true });
      const ice = cannabis({ id: "melt-ice-hash", category: "concentrate", format: "ice_hash", dabable: true });
      const shatter = cannabis({ id: "slab-shatter", category: "concentrate", format: "shatter" });
      for (const product of [dabableHash, ice, shatter]) {
        expect(marked([product], [product, ...shared], "what else")).toEqual([
          { id: "dab-tool", strength: "recommended" },
        ]);
      }
    });

    it("treats an infused pre-roll as a pre-roll before flower", () => {
      const infused = cannabis({ id: "infused", category: "flower", format: "infused_pre_roll" });
      expect(marked([infused], [infused, wick], "How much is it?")).toEqual([
        { id: "wick-lighter", strength: "required" },
      ]);
      expect(marked([flower], [flower, wick], "How much is it?")).toEqual([]);
    });

    it("uses cartridge, disposable, oil, and tincture after flower", () => {
      const cartridge = cannabis({ id: "cartridge-510", category: "vape", format: "cartridge", connection: "510" });
      const disposable = cannabis({
        id: "usb-c-disposable",
        category: "vape",
        format: "disposable",
        connection: "usb_c",
        rechargeable: true,
      });
      const oil = cannabis({ id: "plain-oil", category: "oil", size: { amount: 30, unit: "ml" } });
      const tincture = cannabis({ id: "tincture", category: "vape", format: "tincture" });

      expect(marked([cartridge], [cartridge, ...shared], "How much is it?")).toEqual([
        { id: "battery-510", strength: "required" },
      ]);
      expect(marked([disposable], [disposable, ...shared], "what else")).toEqual([
        { id: "usb-c-cable", strength: "optional" },
      ]);
      expect(marked([oil], [oil, ...shared], "what else")).toEqual([{ id: "oral-syringe", strength: "optional" }]);
      expect(marked([tincture], [tincture, ...shared], "what else")).toEqual([
        { id: "oral-syringe", strength: "optional" },
      ]);
    });

    it("gives edible, beverage, topical, capsule, and a vape with no format no fits", () => {
      const kinds = ["edible", "beverage", "topical", "capsule", "vape"] as const;
      for (const category of kinds) {
        const product = cannabis({ id: category, category });
        expect(marked([product], [product, ...shared, ashtray], "what else do I need")).toEqual([]);
      }
    });
  });

  describe("fail-closed checks", () => {
    const battery = accessory("battery-510", "510 Battery", "Northwind", "battery", 1600, { connection: "510" });
    const pod = accessory("pod-battery", "Pod Battery", "Cedar Co", "battery", 2200, { connection: "pod" });
    const bareBattery = accessory("bare-battery", "Bare Battery", "Harbour", "battery", 800);
    const charger = accessory("charger-510", "510 Charger", "Northwind", "charger", 900, { connection: "510" });
    const podCharger = accessory("charger-pod", "Pod Charger", "Cedar Co", "charger", 900, { connection: "pod" });
    const bareCharger = accessory("bare-charger", "Bare Charger", "Harbour", "charger", 700);
    const caseAccessory = accessory("case", "Case", "Harbour", "protective_case", 600);

    it("matches a cartridge battery and charger only when the connection is stored on both", () => {
      const cartridge = cannabis({ id: "cartridge-510", category: "vape", format: "cartridge", connection: "510" });
      const catalog = [cartridge, pod, bareBattery, battery, podCharger, bareCharger, charger, caseAccessory];
      expect(marked([cartridge], catalog, "How much is it?")).toEqual([
        { id: "battery-510", strength: "required" },
      ]);
      expect(marked([cartridge], catalog, "what else")).toEqual([
        { id: "battery-510", strength: "required" },
        { id: "charger-510", strength: "optional" },
        { id: "case", strength: "optional" },
      ]);

      const unconnected = cannabis({ id: "mystery-cart", category: "vape", format: "cartridge" });
      expect(marked([unconnected], [unconnected, battery, charger, caseAccessory], "what else")).toEqual([
        { id: "case", strength: "optional" },
      ]);
    });

    it("matches a charging cable only for a rechargeable disposable with the same connection", () => {
      const cable = accessory("usb-c-cable", "USB-C Cable", "Harbour", "charging_cable", 1100, { connection: "usb_c" });
      const other = accessory("pod-cable", "Pod Cable", "Cedar Co", "charging_cable", 1100, { connection: "pod" });
      const bare = accessory("bare-cable", "Bare Cable", "Northwind", "charging_cable", 900);
      const rechargeable = cannabis({
        id: "usb-c-disposable",
        category: "vape",
        format: "disposable",
        connection: "usb_c",
        rechargeable: true,
      });
      const spent = cannabis({
        id: "solo-disposable",
        category: "vape",
        format: "disposable",
        rechargeable: false,
      });
      const omitted = cannabis({ id: "plain-disposable", category: "vape", format: "disposable", connection: "usb_c" });
      const noConnection = cannabis({
        id: "loose-disposable",
        category: "vape",
        format: "disposable",
        rechargeable: true,
      });
      const catalog = [cable, other, bare];

      expect(marked([rechargeable], [rechargeable, ...catalog], "what else")).toEqual([
        { id: "usb-c-cable", strength: "optional" },
      ]);
      expect(marked([spent], [spent, ...catalog], "what else")).toEqual([]);
      expect(marked([omitted], [omitted, ...catalog], "what else")).toEqual([]);
      expect(marked([noConnection], [noConnection, ...catalog], "what else")).toEqual([]);
      expect(marked([rechargeable], [rechargeable, other, bare], "what else")).toEqual([]);
    });

    it("offers a bong for a dabable Product only when that bong is concentrate-compatible", () => {
      const shatter = cannabis({ id: "slab-shatter", category: "concentrate", format: "shatter" });
      const beaker = accessory("beaker-bong", "Beaker Bong", "Cedar Co", "bong", 8900, {
        concentrateCompatible: true,
      });
      const straight = accessory("straight-bong", "Straight Bong", "Harbour", "bong", 7200);
      const markedFalse = accessory("glass-bong", "Glass Bong", "Northwind", "bong", 6400, {
        concentrateCompatible: false,
      });
      const dabTool = accessory("dab-tool", "Dab Tool", "Cedar Co", "dab_tool", 1200);
      expect(marked([shatter], [shatter, straight, markedFalse, beaker], "what else")).toEqual([
        { id: "beaker-bong", strength: "optional" },
      ]);
      expect(marked([shatter], [shatter, dabTool, straight, beaker], "what else")).toEqual([
        { id: "dab-tool", strength: "recommended" },
        { id: "beaker-bong", strength: "optional" },
      ]);
      expect(marked([flower], [flower, straight, beaker], "what else")).toEqual([
        { id: "straight-bong", strength: "optional" },
        { id: "beaker-bong", strength: "optional" },
      ]);
    });

    it("skips an oil syringe and measuring device when the oil includes a dosing device", () => {
      const cask = cannabis({
        id: "cask-oil",
        category: "oil",
        includesDosingDevice: true,
        size: { amount: 30, unit: "ml" },
      });
      const plain = cannabis({ id: "plain-oil", category: "oil", size: { amount: 30, unit: "ml" } });
      const syringe = accessory("oral-syringe", "Oral Syringe", "Cedar Co", "oral_syringe", 300);
      const measure = accessory("measure", "Dropper", "Harbour", "measuring_device", 250);
      expect(marked([cask], [cask, syringe, measure], "what do I need")).toEqual([]);
      expect(marked([plain], [plain, measure, syringe], "what do I need")).toEqual([
        { id: "measure", strength: "optional" },
        { id: "oral-syringe", strength: "optional" },
      ]);
    });

    it("omits a fit the catalog does not stock", () => {
      expect(marked([preroll], [preroll], "what else")).toEqual([]);
      expect(marked([preroll], [preroll, ashtray], "How much is it?")).toEqual([]);
      expect(marked([preroll], [preroll, ashtray], "what else")).toEqual([
        { id: "ashtray", strength: "recommended" },
      ]);
    });
  });

  describe("an Accessory already among the landed Products", () => {
    it("returns nothing for an empty landed list", () => {
      expect(marked([], [preroll, wick, ashtray], "what else")).toEqual([]);
    });

    it("lets an Accessory produce no fits and omits it when it is already landed", () => {
      expect(marked([wick], [wick, clip, preroll, ashtray], "what else")).toEqual([]);
      expect(marked([preroll, wick], [preroll, wick, clip, ashtray], "How much is it?")).toEqual([
        { id: "clip-lighter", strength: "required" },
      ]);
      expect(marked([wick, preroll], [wick, preroll, clip, ashtray], "what else")).toEqual([
        { id: "clip-lighter", strength: "required" },
        { id: "ashtray", strength: "recommended" },
      ]);
    });
  });

  describe("the demo catalog", () => {
    it("shows the lighters the shop sells whenever a pre-roll is in view", () => {
      const landed = demoProduct("pink-kush-preroll");
      expect(marked([landed], demo, "Harbour Pink Kush Pre-Roll 1 g")).toEqual([
        { id: "wick-lighter", strength: "required" },
        { id: "clip-lighter", strength: "required" },
      ]);
    });

    it("keeps hash, dabable, cartridge, disposable, oil, flower, and a formatless vape apart", () => {
      expect(marked([demoProduct("kiln-hash")], demo, "what else")).toEqual([
        { id: "wick-lighter", strength: "optional" },
        { id: "clip-lighter", strength: "optional" },
      ]);
      expect(marked([demoProduct("melt-ice-hash")], demo, "what else")).toEqual([
        { id: "beaker-bong", strength: "optional" },
      ]);
      expect(marked([demoProduct("slab-shatter")], demo, "anything else")).toEqual([
        { id: "beaker-bong", strength: "optional" },
      ]);
      expect(marked([demoProduct("cartridge-510")], demo, "How much is the Harbour 510 Cartridge?")).toEqual([
        { id: "battery-510", strength: "required" },
      ]);
      expect(marked([demoProduct("cartridge-510")], demo, "what else")).toEqual([
        { id: "battery-510", strength: "required" },
      ]);
      expect(marked([demoProduct("usb-c-disposable")], demo, "what do I need")).toEqual([
        { id: "usb-c-cable", strength: "optional" },
      ]);
      expect(marked([demoProduct("solo-disposable")], demo, "what else")).toEqual([]);
      expect(marked([demoProduct("cask-oil")], demo, "what will I need")).toEqual([]);
      expect(marked([demoProduct("citrus-spark")], demo, "what else")).toEqual([]);
      expect(marked([demoProduct("night-chocolate")], demo, "accessory")).toEqual([]);
      expect(marked([demoProduct("sparkling-berry")], demo, "anything else")).toEqual([]);
      expect(marked([demoProduct("blue-dream-35")], demo, "what else")).toEqual([
        { id: "wick-lighter", strength: "optional" },
        { id: "beaker-bong", strength: "optional" },
        { id: "clip-lighter", strength: "optional" },
        { id: "straight-bong", strength: "optional" },
      ]);
    });
  });
});
