# Budtender

Budtender helps Canadian cannabis retailers answer customer questions about the products they sell, grounded in the retailer's own data and clearly sourced outside reference data.

## Language

### Retail

**Retailer**:
A licensed Canadian cannabis store that uses Budtender to serve its customers.
_Avoid_: Dispensary, store, client

**Product**:
A sellable item in a **Retailer**'s catalog. The **Retailer** is the authority on every attribute of its own **Products**.
_Avoid_: SKU, item, listing

**Product Reference**:
Outside information about one commercial product, identified by brand and product name. It may supply a potency the **Retailer** omitted. It never overrides an attribute the **Retailer** already prints, and it is never a **Strain Reference**.
_Avoid_: hibuddy data, listing, scrape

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
General information about a **Strain** from an outside source such as StrainAPI. Describes the **Strain** in general, never a specific **Product** or batch, and is never the authority on a **Product**. When a **Product** omits an attribute other than an **Effect**, a **Strain Reference** may supply that attribute as information about the **Strain**.
_Avoid_: Strain data, Leafly data

**Effect**:
A claimed mental or bodily result of cannabis, such as relaxation or energy. Not an attribute of a **Product** or a **Strain**.
_Avoid_: Benefit, high, experience

**Match**:
The link between a **Product** (or a customer's strain question) and a **Strain Reference**. `confirmed` means one **Strain Reference** has that same strain name. `possible` means more than one **Strain Reference** has it, and the **Budtender Agent** asks which one. `none` means no **Strain Reference** has it. Only a `confirmed` **Match** may be stated as that **Strain**. A `none` **Match** is never a **Source**.
_Avoid_: Lookup result, hit

### Agent

**Budtender Agent**:
The AI assistant that answers customer questions about **Products** and **Strains**, using only what the **Retailer**'s catalog, **Product References**, and **Strain References** provide.
_Avoid_: Bot, chatbot, assistant

**Source**:
A **Product**, **Product Reference**, or **Strain Reference** the **Budtender Agent** retrieved while answering one reply. A **Source** is recorded from what was retrieved, not from what the reply claims to use. A `none` **Match** retrieves nothing, so it is never a **Source**.
_Avoid_: Citation, reference (alone), link
