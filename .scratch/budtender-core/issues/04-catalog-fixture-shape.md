# What does a Product look like in the Milestone 1 catalog fixture?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Which attributes does a **Product** in the Retailer catalog JSON fixture carry for Milestone 1, and how many sample Products does it hold?

- Core fields (name, brand, category, format, size, price, THC/CBD, terpenes when the Retailer has them, Strain name).
- Which attributes are optional, and how "unknown" is represented so the agent never fills the gap.
- What `searchCatalog` filters on, and whether the fixture deliberately includes awkward cases (shared Strain names, missing terpenes, marketing names).

## Answer

The fixture is one JSON document, `{ retailers: [{ id, name, products }] }`. Milestone 1 ships one Retailer: `id` `"demo"`, `name` `"Demo Cannabis"`. `id` is the `retailerId` matched exactly by `POST /v1/chat`. Where the file sits in `catalog/` is [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md).

A Product carries only these attributes. An unknown attribute is omitted. A present `0` is a real measurement. The fixture never uses `null`, `""`, `"unknown"`, or an empty array as a stand-in. A Product in the file is one the Retailer offers.

| Attribute | Required | Shape |
|---|---|---|
| `id` | yes | Stable slug, unique within the Retailer. This is the `productId` on a retailer **Source**. |
| `name` | yes | Shelf name. It may differ from the Strain name. |
| `brand` | yes | Non-empty string. |
| `category` | yes | `flower`, `pre_roll`, `vape`, `edible`, `oil`, `capsule`, `beverage`, `concentrate`, `topical`. |
| `size` | yes | `{ amount, unit: "g" \| "ml" \| "each", count? }`. `count` is omitted for a single unit. |
| `priceCents` | yes | Integer, CAD. |
| `strainName` | no | Cultivar name the Retailer prints. |
| `labelledType` | no | `indica`, `sativa`, `hybrid`, or `blend`. Glossary: **Labelled type**. |
| `lineage` | no | Parent cross copied as printed. Glossary: **Lineage**. |
| `potency` | no | `thc` and `cbd`, each `{ min, max?, unit }` with unit `percent`, `mg_per_g`, `mg_per_unit`, or `mg_per_package`. `max` is omitted for a single labelled value. |
| `terpenes` | no | `{ name, percent? }[]`. |

There is no Strain identifier and no breeder. Printed `lineage` does not by itself decide a **Match**; that rule is [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). Terms live in `GLOSSARY.md`.

`searchCatalog` runs over the Retailer already fixed by the chat request. Every argument is optional and the arguments combine by AND. No arguments returns that Retailer's whole catalog, in fixture order.

- `query`: one case-insensitive substring over `name`, `brand`, `strainName`, `lineage`, and terpene names. A missing field is skipped. A provided `query` is non-empty.
- `category` and `labelledType`: exact enum match.
- `minPriceCents` and `maxPriceCents`: bounds on `priceCents`. A reversed range matches nothing.
- `sizeAmount` and `sizeUnit`: a pair, exact match on `size`. `count` is ignored.

Potency and terpene amounts are not filter arguments. Each result is the stored Product. The tool does not rank, fill gaps, or add fields. No matches is an empty list. How often the agent may call the tool is [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md).

The original sample is these 9 Products. Brands are fictional except Pure Sunfarms. `capsule` and `topical` stay legal and have no sample row. Rows that exercise **Accessory fits**, including concentrate and oil, are [Which demo Products cover Accessory fits?](16-demo-accessory-products.md). Sample terpenes are names only. `pink-rhino-35` omits potency so a hibuddy **Product Reference** can fill it ([How does a hibuddy Product Reference fill a missing potency?](11-hibuddy-product-reference.md)).

| id | brand | name | category | size | priceCents | strainName | labelledType | lineage | potency | terpenes |
|---|---|---|---|---|---|---|---|---|---|---|
| `blue-dream-35` | Cedar Co | Blue Dream | flower | 3.5 g | 3200 | Blue Dream | hybrid | Blueberry × Haze | THC 17–24% | Myrcene, Pinene |
| `blue-dream-5pack` | Cedar Co | Blue Dream 5-Pack | pre_roll | 0.5 g × 5 | 2800 | Blue Dream | hybrid | Blueberry × Haze | THC 20% | |
| `pink-kush-35` | Northwind | Pink Kush | flower | 3.5 g | 3600 | Pink Kush | indica | | THC 20–26%, CBD 0% | Caryophyllene |
| `pink-kush-preroll` | Harbour | Pink Kush Pre-Roll | pre_roll | 1 g | 1400 | Pink Kush | indica | | THC 18% | |
| `moon-glue` | Northwind | Moon Glue | flower | 3.5 g | 4000 | GG4 | hybrid | Wedding Cake x Gelato #33 | THC 25% | |
| `night-chocolate` | Cedar Co | Night Chocolate | edible | 2 each | 800 | | | | THC 10 mg per unit | |
| `citrus-spark` | Harbour | Citrus Spark | vape | 1 g | 4200 | Super Lemon Haze | sativa | | THC 85% | |
| `sparkling-berry` | Cedar Co | Sparkling Berry | beverage | 355 ml | 600 | | | | THC 5 mg and CBD 5 mg per unit | |
| `pink-rhino-35` | Pure Sunfarms | Pink Rhino | flower | 3.5 g | 3800 | | | | | |

Flower, pre-roll, and vape potency is `percent`. The edible and the beverage use `mg_per_unit`. Blank cells are omitted keys. The two Pink Kush rows share a Strain name across brands. Moon Glue's shelf name, Strain name, and lineage are three different strings. Blue Dream is the sample Strain name StrainAPI actually has.

## Comments

Accessory fields are [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md). The fifteen rows that follow Pink Rhino are [Which demo Products cover Accessory fits?](16-demo-accessory-products.md). `citrus-spark` stays a `vape` with no format, so it takes no accessory fits.
