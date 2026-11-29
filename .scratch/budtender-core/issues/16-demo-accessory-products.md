# Which demo Products cover Accessory fits?

Type: grilling
Status: open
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

## Comments

`accessoryKind` slugs and the fit rows are in the answer of [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md).
