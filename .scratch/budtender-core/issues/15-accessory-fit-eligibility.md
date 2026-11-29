# How does a turn choose eligible Accessory fits?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Code attaches **Accessory** **Products** for a turn about one **Product**, several **Products**, or a list. A strain question with no **Product**, and an empty result, attach none. `clarifying` stays whatever [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md) already decided. The **Product** the customer asked about stays the subject.

This ticket locks the resolver: who decides the customer asked for the weaker fits, what the speak packet carries for each **Accessory**, and where the fit data lives. The lists and checks below are settled. Do not relitigate them. Grilling and domain-modeling apply, and so does codebase-design: the resolver is a module with a small interface.

### Settled fits

One list per product kind. There is no consumption method. A fit the catalog cannot fill is left unsaid.

Resolve the kind in this order. The first hit wins.

1. `format: hash` without `dabable`. Hash fits.
2. `category: concentrate`, or `dabable: true`, including resin, wax, rosin, shatter, and ice hash. Concentrate fits only, so a dabable hash does not also take the hash list.
3. `category: pre_roll`, or `format: infused_pre_roll`. Pre-roll fits.
4. `category: flower`. Flower fits.
5. `format: cartridge`. Cartridge fits.
6. `format: disposable`. Disposable fits.
7. `category: oil`, or `format: tincture`. Oil fits.
8. `category` `edible`, `beverage`, `topical`, or `capsule`. No fits.
9. `category: vape` with no format, and anything else. No fits.

| Kind | Required | Recommended | Optional |
|---|---|---|---|
| Pre-roll, including infused | lighter | ashtray | incense, smell-proof container |
| Dried flower | | | rolling papers, lighter, rolling tips, grinder, rolling tray, pipe, pipe cleaner, bong, cleaning accessories, dry-herb vaporizer, storage jar, humidity pack |
| Hash | | | pipe, rolling papers, lighter, airtight container |
| Dabable concentrate | | dab tool | dab rig, banger, torch, carb cap, e-rig, silicone container, hot knife, and a bong only when that bong is concentrate-compatible |
| Vape cartridge | compatible battery | | compatible charger, protective case |
| Disposable vape | | | charging cable, only when the device is rechargeable and the cable matches |
| Oil and tincture | | | oral syringe or measuring device, skipped when the product already includes one |

### Settled catalog shape

This amends [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md). Unknown values stay omitted.

- `category` gains `accessory`.
- A cannabis **Product** may set `format`: `infused_pre_roll`, `hash`, `cartridge`, `disposable`, `tincture`, `resin`, `wax`, `rosin`, `shatter`, or `ice_hash`.
- An **Accessory** requires `accessoryKind`.
- Optional: `connection`, `rechargeable`, `includesDosingDevice`, `concentrateCompatible`, `dabable`.

Checks are a fixed set. A missing value fails closed: the **Accessory** is not eligible. A new kind or a new fit is data. A new check is an engine change.

- `connection`: the **Accessory**'s `connection` equals the cannabis **Product**'s `connection`. Used for the cartridge battery and charger, and for the disposable cable.
- `rechargeable`: the disposable's `rechargeable` is true, and the cable also passes `connection`.
- `includesDosingDevice`: when true, skip the syringe fit.
- `concentrateCompatible`: the bong is eligible for a dabable **Product** only when this is true.

A banger is the accessory kind `banger`. Matching a banger to a particular rig is not one of these checks.

### Settled selection

Candidates are every catalog **Accessory** that fills a fit, in fixture order. Dedupe by `id`. When two cannabis **Products** demand the same **Accessory**, it appears once, at the stronger strength (`required` over `recommended` over `optional`).

Required matches are always eligible, even when there are more than 4. Recommended matches are eligible only when the customer asks what else to get, what they need in order to use the **Product**, or for accessories. Optional matches use that same ask. After the required matches, recommended matches fill to 4 **Accessory** **Products**, then optional matches fill to 4. The customer-facing **Products** stay in their existing order. **Accessory** **Sources** follow them, in the emitted order, then a **Product Reference**, then **Strain Reference** records.

## Answer

Code decides which **Accessory fits** are eligible, from the landed **Products** and the latest user message, before the packet is built. The speak rules only phrase **Accessories** already in the packet. `clarifying` stays as [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md) decided it. This answer amends that ticket's packet and **Source** order.

### Ask

The latest user message asks when, compared case-insensitively, it contains any of these substrings: `what else`, `anything else`, `what do i need`, `what will i need`, `need to use`, `accessory`.

It also asks when it names an **Accessory** kind. Split the `accessoryKind` slug on `_`. Every word must appear as a whole word. Hyphens and spaces are word breaks, and order does not matter, so "smell-proof container" matches `smell_proof_container`. A named kind opens the same ask. It does not move that kind ahead of the cap.

Required fits are eligible on every landing that has **Products**. Recommended and optional fits are eligible only when the message asks, and they share that one decision. The latest message is the whole input. Earlier turns are not read. If this turn's landed **Products** are empty, nothing attaches. If search recovers a **Product**, the fits attach.

### Resolver

`packages/platform/src/accessories/` exports one function. `runTurn` calls it on every landing, including a strain question and an empty result.

```ts
resolveEligibleAccessories({
  products,          // landed Products, packet order
  catalog,           // this Retailer's Products, fixture order
  latestUserMessage, // latest user message only
}): Array<{ product, strength: "required" | "recommended" | "optional" }>
```

The caller needs to know:

- `products` is the landed **Products**. An **Accessory** in that list produces no fits of its own.
- `catalog` is the whole catalog. The caller does not pull **Accessories** out first.
- An **Accessory** whose `id` is already in `products` is omitted. The landed row gains no `strength`.
- The return is the emission order. Every required match, in fixture order, then recommended in fixture order while the **Accessory** count is under 4, then optional in fixture order while the count is under 4. The weaker tiers appear only when the message asks. One `id` appears once, at the stronger strength (`required`, then `recommended`, then `optional`), in that tier's fixture position.
- An empty `products` array returns an empty array. An unfilled fit and a failed check are omissions. The function does not warn or throw.
- `runTurn` copies the sayable fields plus `strength` into the packet. It appends the returned **Accessories** as retailer **Sources** (`kind: "retailer"`, `productId`, `productName`) after the landed **Products**, in this order, then a **Product Reference**, then **Strain Reference** records. A **Source** already recorded for a landed **Product** is not repeated.
- Kind order and the four checks stay inside the module. The caller does not reimplement them.

### Fit document

`packages/platform/src/accessories/fits.json` is the only fit document. Nothing else varies across it, so it is not a port. Each row is one resolved kind (`dabable`, `hash`, `pre_roll`, `flower`, `cartridge`, `disposable`, or `oil`), one `accessoryKind` slug, one `strength`, and at most one check: `connection`, `rechargeable`, `includesDosingDevice`, or `concentrateCompatible`.

The engine resolves the kind in the settled order, then reads that kind's rows. A dabable hash uses the `dabable` rows only. An infused pre-roll uses the `pre_roll` rows. The `rechargeable` check means the disposable's `rechargeable` is true and the cable's `connection` matches. `includesDosingDevice` skips the row when the cannabis **Product** has that flag. A check the engine does not implement matches nothing.

A new kind or a new row edits the document. A new check edits the module.

| Kind | Strength | accessoryKind | Check |
|---|---|---|---|
| `pre_roll` | required | `lighter` | |
| `pre_roll` | recommended | `ashtray` | |
| `pre_roll` | optional | `incense` | |
| `pre_roll` | optional | `smell_proof_container` | |
| `flower` | optional | `rolling_papers`, `lighter`, `rolling_tips`, `grinder`, `rolling_tray`, `pipe`, `pipe_cleaner`, `bong`, `cleaning_accessories`, `dry_herb_vaporizer`, `storage_jar`, `humidity_pack` | |
| `hash` | optional | `pipe`, `rolling_papers`, `lighter`, `airtight_container` | |
| `dabable` | recommended | `dab_tool` | |
| `dabable` | optional | `dab_rig`, `banger`, `torch`, `carb_cap`, `e_rig`, `silicone_container`, `hot_knife` | |
| `dabable` | optional | `bong` | `concentrateCompatible` |
| `cartridge` | required | `battery` | `connection` |
| `cartridge` | optional | `charger` | `connection` |
| `cartridge` | optional | `protective_case` | |
| `disposable` | optional | `charging_cable` | `rechargeable` |
| `oil` | optional | `oral_syringe` | `includesDosingDevice` |
| `oil` | optional | `measuring_device` | `includesDosingDevice` |

Flower, hash, and the unchecked dabable rows are one row per slug. The oil pair is the settled "oral syringe or measuring device" fit.

### Packet

The packet is one list. `strength` is the only mark on each **Accessory**. Its value is `required`, `recommended`, or `optional`.

On one **Product**, and on a list, each returned **Accessory** carries `id`, `name`, `brand`, `category`, `size`, `priceCents`, `accessoryKind`, `connection` when the catalog stored it, and `strength`.

On several **Products**, each returned **Accessory** carries `brand`, `name`, `accessoryKind`, `size`, and `strength`.

`rechargeable`, `includesDosingDevice`, `concentrateCompatible`, and `dabable` stay out of the packet. The resolver has already applied them.

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) amends the speech. The reply does not name **Accessories**. The test chat renders the packet's **Accessories** under the message. The resolver, the cap, and the packet fields stay as this ticket decided them.

[Which demo Products cover Accessory fits?](16-demo-accessory-products.md) amends the kind order. A **Product** with `format: hash` and `dabable` omitted is resolved before `category: concentrate`, so a plain hash can be a concentrate and still take hash fits. A **Dabable** hash still takes concentrate fits only. The fit document is unchanged.
