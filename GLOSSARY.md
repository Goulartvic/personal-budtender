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

### Strains

**Strain**:
A named cannabis cultivar. A **Product** may be labelled with a **Strain** name, but the name alone does not prove the genetics or chemistry.
_Avoid_: Cultivar (in UI copy), variety

**Strain Reference**:
General information about a **Strain** from an outside source such as StrainAPI. Describes the **Strain** in general, never a specific **Product** or batch, and is never the authority on a **Product**.
_Avoid_: Strain data, Leafly data

**Match**:
The link between a **Product** (or a customer's strain question) and a **Strain Reference**, with a status of `confirmed`, `possible` or `none`. Only a `confirmed` **Match** may be presented without a caveat.
_Avoid_: Lookup result, hit

### Agent

**Budtender Agent**:
The AI assistant that answers customer questions about **Products** and **Strains**, using only what the **Retailer**'s catalog and **Strain References** provide.
_Avoid_: Bot, chatbot, assistant
