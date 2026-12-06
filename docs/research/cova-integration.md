# What integrating the Widget with Cova takes

Research for [issue #17](https://github.com/Goulartvic/personal-budtender/issues/17), feeding the platform decision in [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8). Researched 2026-12-05.

**How to read this.** Every statement of fact cites the primary source it came from. Statements marked _Inference_ are reasoning from the cited facts, not something a source says. Anything that could not be confirmed against a primary source is in [Open questions](#open-questions-unverified) and is not stated as fact anywhere else.

Market share is out of scope. A belief that most Canadian **Retailers** use Cova is not a fact here. Vendor marketing numbers are not used as share.

## Summary

- Cova is a cannabis point-of-sale and the system of record for catalog, stock, and orders. It also sells **Cova eCommerce**, a customer-facing shop a **Retailer** adds to its own website. A **Company** in the API may be physical stores, a virtual ecommerce presence, or both.
- A third party reads **Products**, prices, images, specifications, package details (strain, cannabinoids, terpenes), and stock counts from the Data Platform, after Cova emails an onboarding package. Stock is `InStockQuantity` per location and room.
- The documented write is a sales order into the POS, not a customer **Cart**. Creating one needs an integrator id that Cova also emails. Purchase-limit checks exist only on the POS. Cova provides no webhooks.
- Cova names Shopify, Breadstack, Carrot, Mosaic, and Rank Really High as eCommerce partners in front of the POS. Jane's own docs show Jane orders landing in Cova. These are not substitutes for Cova.
- A **Demo Storefront** still needs that onboarding package. The docs name demo companies, "Cova Café" and "Cova Canada", and do not describe a self-serve sandbox.
- _Inference:_ the documented API does not force a public URL, because the integrator calls Cova and Cova does not call back.

## What Cova is

Cova's API defines a **Company** as "a business, firm, or corporation that may operate one or many locations as physical brick-and-mortar stores and/or virtual ecommerce presence." A **Location** is "a physical store or dispensary customers can visit." ([Data Platform](https://integrators.covasoftware.com/docs/api/data-platform/))

Cova's own product FAQ, last updated 27 November 2026, describes the suite as "POS, eCommerce, Payments, Inventory Management, and Custom Reporting & Analytics." It says a new dispensary needs a compliant POS and "either full eCommerce or a simple online ordering page," and that custom websites and eCommerce platforms "already integrate seamlessly with Cova." The POS subscription includes a self-serve kiosk. eCommerce is an additional module, priced on that page at $149/month. The same page says Cova "integrates with a wide range of eCommerce platforms and marketplaces" so pricing, inventory, and the catalog "sync to your online menus in real time." ([Cova FAQ](https://www.covasoftware.com/faq))

The self-serve menu on that page is an in-store kiosk: customers "browse your menu, add items to their cart and send an express checkout order from a kiosk or tablet." ([Cova FAQ](https://www.covasoftware.com/faq))

**Cova eCommerce**, on Cova's product page, is "a branded shop page" customers use "from your website" for pickup or delivery. Cova says to "add to any existing website," that online orders "appear on your staff's POS instantly," and that the module includes purchase limits and age verification. The same page says clients have replaced Dutchie shop pages with Cova. That is Cova's claim about its own customers, not a count. ([Cova eCommerce](https://www.covasoftware.com/ecommerce))

_Inference:_ Cova POS and Cova eCommerce are different products. The POS holds the catalog and stock. The shop the customer opens is either Cova eCommerce or some other **Storefront** synced to the POS.

## Access

Credentials come only from Cova. The developer terms say access credentials "must" be obtained from Cova, "will be provided to you in an onboarding package," and are "provided in plain-text by email." They must be kept secret. The getting-started page says the same: email `apisupport@covasoftware.com` for a package. ([Getting Started](https://integrators.covasoftware.com/docs/getting-started/))

Authorized calls use an OAuth2 access token. The token request is `POST https://accounts.iqmetrix.net/v1/oauth2/token` with `grant_type` `password` and the username, password, client id, and client secret from the package. The token is valid for 43200 seconds (about 12 hours). ([API FAQ](https://integrators.covasoftware.com/docs/troubleshooting/))

`CompanyId` "is included in every integration onboarding package." ([Data Platform](https://integrators.covasoftware.com/docs/api/data-platform/))

Creating a sales order also needs an integrator id. Cova's FAQ says to email `apisupport@covasoftware.com` and to say whether the id is for online or in-store orders, plus the company name and the integrator. ([API FAQ](https://integrators.covasoftware.com/docs/troubleshooting/))

The terms allow test data "in a demo environment" with no personal information. Test products in the demo companies "Cova Café" or "Cova Canada" must have a realistic image, an existing product name, a price, and inventory, or be archived within 48 hours. Both companies "are used for sales pitch demos." ([Getting Started](https://integrators.covasoftware.com/docs/getting-started/))

_Inference:_ there is no **Demo Storefront** a team can stand up without Cova sending credentials. The named demo companies are Cova's sales environments, not a self-serve sandbox.

No page read here says the **Retailer** must click an approval inside Cova. What is documented is that Cova emails the package and the integrator id. The click-path, if any, is unverified.

## Catalog, details, and stock

The Data Platform returns, in one paged call, product properties, specifications, images and other assets, stock levels (Availability), pricing, taxes, and cannabis package details. ([Data Platform](https://integrators.covasoftware.com/docs/api/data-platform/))

The call is `POST /dataplatform/v1/companies/{companyId}/DetailedProductData` on `https://api.covasoft.net`. `IncludeAvailability` adds availability. `InStockOnly` limits that availability to rows with quantity greater than zero and does not drop the product itself. `SellingRoomOnly` limits availability to the default selling room. Paging uses `Skip` and `Top`, and `Top` maxes at 500. By default only `Active` products are returned, and only those "should be shown to consumers for sale." ([Data Platform](https://integrators.covasoftware.com/docs/api/data-platform/), [Endpoints](https://integrators.covasoftware.com/docs/api/data-platform/endpoints/))

`AvailabilityResource.InStockQuantity` is the "quantity of this product in stock, at this location, in this room." The same object includes `OnOrderQuantity`, `OnHoldQuantity`, room id, and package id. ([Endpoints](https://integrators.covasoftware.com/docs/api/data-platform/endpoints/))

Product fields used by a menu include `Name`, `HeroShotUri`, and `ProductSpecifications` (`DisplayName`, `Value`, `Unit`). Package details include `Strain`, `TerpeneProfile`, and `Cannabinoids` (`CannabinoidType` such as THC or CBD, plus min and max). ([Endpoints](https://integrators.covasoftware.com/docs/api/data-platform/endpoints/))

A room segregates inventory inside a location. "Only one room can be designated for processing sales." ([Data Platform](https://integrators.covasoftware.com/docs/api/data-platform/))

_Inference:_ a stock count for the shop floor is `InStockQuantity` where `IsSellingRoom` is true, or the result of calling with `SellingRoomOnly`. The docs do not name a separate "available to sell online" quantity.

## Cart and orders

The Sales Order API creates a sales order at a location. `PUT v1/TIPCovaOrder({orderId})` and `PUT v1/TEPCovaOrder({orderId})` "create a Sales Order for a specified location" and require an integrator id "which will identify the source of the order within Cova." The base URL is `https://api.covasoft.net/covaorderintake`. The integrator generates the order id. The body includes line items, and the order reference "is displayed in Cova POS." ([Sales Order](https://integrators.covasoftware.com/docs/api/sales-order/))

"The logic for purchase limits exists only on the point of sale itself." An over-limit order notifies the POS user. "Purchase limit validation endpoints for integrators" are "not available yet." ([API FAQ](https://integrators.covasoftware.com/docs/troubleshooting/))

"Do you provide WebHooks of any kind? Not at this time." ([API FAQ](https://integrators.covasoftware.com/docs/troubleshooting/))

Cova eCommerce's product page describes the customer cart on that shop: customers browse the menu and place orders, and staff see those orders on the POS. It does not document a third-party call that adds one line to that cart. ([Cova eCommerce](https://www.covasoftware.com/ecommerce))

_Inference:_ the API a third party can call writes an order into the POS. That is past the **Cart**. Checkout and order creation stay with the **Storefront** in this milestone, so this call is the wrong side of that line. Nothing read here lets a **Widget** add a **Product** to the cart the customer is looking at.

_Inference:_ because there are no webhooks and the integrator initiates every call, this path does not force a publicly reachable URL.

## Shopify, Jane, and Dutchie

Cova's own integration guide says "Cova POS offers turnkey integrations with top eComm platforms like Shopify, Breadstack, Carrot, Mosaic, and more," and recommends "Cova + Shopify" for "hybrid retailers selling cannabis, hemp, and accessories" in the U.S. and Canada. It calls Breadstack "one of the most popular solutions for Canadian retailers operating multiple locations." That popularity line is Cova's claim, not a measured share. The same page describes Cova eCommerce as "a live menu link you can instantly embed on your website," set against those partner platforms. ([Cannabis POS eCommerce integration guide](https://www.covasoftware.com/blog/cannabis-pos-ecommerce-integration-guide-for-dispensaries))

Jane's partner docs: "As soon as an order is placed, the Jane order will load in Cova under your orders tab." Staff process it in Cova, and cancelling it cancels it in both. ([Jane x Cova Order Integration](https://docs.iheartjane.com/partner-success/jane-integrations-and-more/pos-integrations/jane-x-cova-order-integration))

_Inference:_ Shopify and Jane are **Storefronts** in front of Cova. Cova receives their orders. Choosing Cova does not choose the site the **Widget** is installed on.

Dutchie's help-center article on a Cova setup returned HTTP 403 to a plain fetch, so its steps are not used. Cova's eCommerce page says many of its clients "have replaced their Dutchie shop pages with Cova." That is Cova's marketing claim. ([Cova eCommerce](https://www.covasoftware.com/ecommerce))

## What this means for the platform decision

These are trade-offs for [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8). This file does not make the decision.

- **Cova as the system of record.** Stock counts, package potency, and strain text are available, which the Shopify script path does not give. The cost is an onboarding package from Cova, a password grant, and a `CompanyId` per **Retailer**.
- **Cova as the Storefront.** Cova eCommerce is a real shop on the **Retailer**'s site, with a cart and with orders flowing to the POS. No documented API adds a line to that cart. Standing up a demo still waits on Cova.
- **Cova sales order as the Cart.** The documented write creates a POS order. This milestone stops at the **Cart**.
- **Shopify beside Cova.** Cova's own guide treats Shopify as a partner **Storefront**, not as a rival POS. A **Widget** on Shopify can still be how a Cova **Retailer** is reached, if some later seam reads stock from Cova.

## Open questions (unverified)

1. **Retailer consent.** Whether a **Retailer** must approve Budtender inside Cova Hub, or whether Cova's emailed package is the whole gate.
2. **Cova eCommerce cart.** Whether any undocumented or partner-only call adds a **Product** to the shop cart the customer sees. The public Sales Order API creates a POS order instead.
3. **Self-serve demo.** Whether "Cova Café" or "Cova Canada" can be used without a sales conversation. The docs assume an onboarding package.
4. **Online sellable quantity.** `InStockQuantity` is per room. No field is named as the quantity the online menu is allowed to sell.
5. **Dutchie setup.** The Dutchie Help Center article `12883534313747` was not readable here (HTTP 403).
6. **Market share.** No primary source was gathered for how common Cova, Shopify, Jane, Dutchie, or Breadstack are among Canadian **Retailers**.
