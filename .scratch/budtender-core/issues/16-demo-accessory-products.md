# Which demo Products cover Accessory fits?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

The demo catalog is the 9 **Products** in [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md). Brands stay fictional except Pure Sunfarms. An unknown attribute is omitted. `citrus-spark` stays a `vape` with no format, so it takes no **Accessory fits**.

Which rows do we add so the settled rules in [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md) are visible in the fixture?

The set needs a case for each of these, and no row whose only job is decoration:

- A required lighter the store sells, and a pre-roll fit the store does not sell, so that fit stays unsaid.
- Two **Accessories** of one kind, so several matches stay in catalog order.
- A plain hash **Product**, and an ice-hash **Product** that is dabable, so only the ice hash takes concentrate fits.
- One other dabable concentrate, a bong with `concentrateCompatible`, and a bong without it.
- A cartridge with a `connection`, a battery that matches, and a battery that does not.
- A rechargeable disposable with a matching cable, and a disposable that is not rechargeable.
- An oil that already includes a dosing device, with a syringe still in the catalog, so the syringe fit is skipped.
- The existing edible and beverage, still with no fits.

## Answer

Fifteen **Products** follow the original nine, in the order below. The original nine stay as [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md) recorded them, including Citrus Spark as a `vape` with no format. Night Chocolate and Sparkling Berry still take no **Accessory fits**. `capsule` and `topical` still have no sample row.

Brands on the new rows are Cedar Co, Northwind, or Harbour. Pure Sunfarms stays on Pink Rhino. An unknown attribute is omitted. Every new row omits `strainName`, `labelledType`, `lineage`, `potency`, and `terpenes`. Size is `{ amount, unit }` with `count` omitted. Every **Accessory** is `category: accessory` and 1 each.

This amends the kind order in [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md). The first hit still wins. A **Product** with `format: hash` and `dabable` omitted takes hash fits before `category: concentrate` is considered. A **Dabable** **Product** still takes concentrate fits only, so a dabable hash does not also take the hash list. The fit document is unchanged.

| id | brand | name | category | format | fields | size | priceCents |
|---|---|---|---|---|---|---|---|
| `kiln-hash` | Harbour | Kiln Hash | concentrate | `hash` | | 1 g | 2400 |
| `melt-ice-hash` | Northwind | Melt Ice Hash | concentrate | `ice_hash` | `dabable: true` | 1 g | 5200 |
| `slab-shatter` | Cedar Co | Slab Shatter | concentrate | `shatter` | | 1 g | 3000 |
| `cartridge-510` | Harbour | 510 Cartridge | vape | `cartridge` | `connection: "510"` | 1 g | 4500 |
| `usb-c-disposable` | Cedar Co | USB-C Disposable | vape | `disposable` | `rechargeable: true`, `connection: "usb_c"` | 1 g | 3700 |
| `solo-disposable` | Northwind | Solo Disposable | vape | `disposable` | `rechargeable: false` | 1 g | 3300 |
| `cask-oil` | Harbour | Cask Oil | oil | | `includesDosingDevice: true` | 30 ml | 4600 |

| id | brand | name | accessoryKind | fields | priceCents |
|---|---|---|---|---|---|
| `wick-lighter` | Northwind | Wick Lighter | `lighter` | | 900 |
| `beaker-bong` | Cedar Co | Beaker Bong | `bong` | `concentrateCompatible: true` | 8900 |
| `clip-lighter` | Cedar Co | Clip Lighter | `lighter` | | 500 |
| `straight-bong` | Harbour | Straight Bong | `bong` | | 7200 |
| `battery-510` | Northwind | 510 Battery | `battery` | `connection: "510"` | 1600 |
| `pod-battery` | Cedar Co | Pod Battery | `battery` | `connection: "pod"` | 2200 |
| `usb-c-cable` | Harbour | USB-C Cable | `charging_cable` | `connection: "usb_c"` | 1100 |
| `oral-syringe` | Cedar Co | Oral Syringe | `oral_syringe` | | 300 |

Blank cells are omitted keys. Each `connection` is a stored string. `rechargeable: false` is a stored value.

Kiln Hash takes hash fits. Melt Ice Hash and Slab Shatter take concentrate fits. The required pre-roll **Accessories** are Wick Lighter, then Clip Lighter. Alphabetical order by `name` is Clip Lighter, then Wick Lighter. Ashtray, incense, smell-proof container, and the dab tool stay unstocked, so those fits stay unsaid. The fixture has no **Accessory** at strength `recommended`.

A dried-flower ask returns Wick Lighter, Beaker Bong, Clip Lighter, Straight Bong. A dabable **Product** returns Beaker Bong only. The 510 cartridge is Harbour and the matching battery is Northwind. The USB-C disposable is Cedar Co and the cable is Harbour. Cask Oil includes a dosing device, and Oral Syringe stays in the catalog so that fit is skipped.

## Comments

`accessoryKind` slugs and the fit rows are in the answer of [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md).
