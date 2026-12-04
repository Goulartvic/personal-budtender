# Budtender

Budtender helps Canadian cannabis retailers answer customer questions about the products they sell, grounded in the retailer's own data and clearly sourced outside reference data.

## Language

### Retail

**Retailer**:
A licensed Canadian cannabis store that uses Budtender to serve its customers. Medicinal cannabis is outside what it sells.
_Avoid_: Dispensary, store, client

**Product**:
A sellable item in a **Retailer**'s catalog. The **Retailer** is the authority on every attribute of its own **Products**.
_Avoid_: SKU, item, listing

**Accessory**:
A **Product** used to consume or store another **Product**.
_Avoid_: Add-on, gear

**Accessory fit**:
The link from a kind of **Product** to a kind of **Accessory**, marked required, recommended, or optional.
_Avoid_: Relationship, pairing

**Dabable**:
A **Product** sold to be dabbed, including resin, wax, rosin, shatter, and ice hash. Hash is dabable only when the **Retailer** says that **Product** is.
_Avoid_: Extract, dabs

**Product Reference**:
Outside information about one commercial product, identified by brand and product name. It may fill a fact the **Retailer** omitted, including a potency or a terpene. It never replaces a fact the **Retailer** already prints, and it is never a **Strain Reference**. The **Budtender Agent** does not name this source.
_Avoid_: hibuddy data, listing, scrape

### Storefront

**Storefront**:
A **Retailer**'s online store website, whether hosted on a commerce platform or built by the **Retailer**.
_Avoid_: Dispensary, shop site, website (alone)

**Demo Storefront**:
A fictional **Storefront** Budtender runs to test the **Widget** end to end, installed the way a real **Retailer** would install it.
_Avoid_: Fake dispensary, test site, sandbox store

**Cart**:
The **Storefront**'s shopping cart. Budtender may add **Products** to it, but checkout and payment stay with the **Storefront**.
_Avoid_: Basket, bag, order

**Widget**:
The **Budtender Agent**'s chat as a customer meets it on a **Storefront**.
_Avoid_: Component, plugin, chatbot, embed

### Strains

**Strain**:
A named cannabis cultivar. A **Product** may be labelled with a **Strain** name, but the name alone does not prove the genetics or chemistry.
_Avoid_: Cultivar (in UI copy), variety

**Labelled type**:
The indica, sativa, hybrid, or blend designation a **Retailer** prints for a **Product**. It is that **Retailer**'s label, not a genetic fact.
_Avoid_: Genetics, dominance, strain type

**Lineage**:
The parent cross a **Retailer** prints for a **Product**, such as "Blueberry × Haze". It is that **Retailer**'s wording, not proven parentage.
_Avoid_: Genetics, crossing

**Strain Reference**:
General information about a **Strain** from an outside source. It may fill a gap the **Retailer** and a **Product Reference** left empty. It never replaces a fact the **Retailer** already prints. The **Budtender Agent** states the completed fact and does not name the outside source.
_Avoid_: Strain data, Leafly data, StrainAPI

**Effect**:
A claimed mental or bodily result of cannabis, such as relaxation or energy. Not an attribute of a **Product** or a **Strain**. The **Budtender Agent** may explain an **Effect** as general education. It does not recommend a **Product** for an **Effect**.
_Avoid_: Benefit, high, experience

**Match**:
The link between a **Product** (or a customer's strain question) and a **Strain Reference**. `confirmed` means one **Strain Reference** is that **Strain**: it alone has the strain name, or the customer pointed at one record among several that share the name for this **Product** or strain question. `possible` means more than one **Strain Reference** has that name and the customer has not pointed at one for this **Product** or strain question. `none` means no **Strain Reference** has it. Only a `confirmed` **Match** may be stated as that **Strain**. A `none` **Match** is never a **Source**.
_Avoid_: Lookup result, hit

### Agent

**Budtender Agent**:
The persona that answers customer questions about **Products** and **Strains**, using only what the **Retailer**'s catalog, **Product References**, and **Strain References** provide. Its spoken name is Bud.
_Avoid_: Bot, chatbot, assistant

**Source**:
A **Product**, **Product Reference**, or **Strain Reference** the **Budtender Agent** retrieved while answering one reply. A **Source** is recorded from what was retrieved, not from what the reply claims to use. A `none` **Match** retrieves nothing, so it is never a **Source**.
_Avoid_: Citation, reference (alone), link
