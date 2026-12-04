# How Canadian cannabis Retailers run their Storefronts, and what integrating the Widget takes

Research for [issue #5](https://github.com/Goulartvic/personal-budtender/issues/5), feeding the platform decision in [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8). Researched 2026-12-03.

**How to read this.** Every statement of fact cites the primary source it came from. Statements marked _Inference_ are reasoning from the cited facts, not something a source says. Anything I could not confirm against a primary source is in [Open questions](#open-questions-unverified) and is not stated as fact anywhere else.

**Coverage is uneven.** Research was cut short. Shopify is well covered. Jane and Dutchie are partly covered. Cova, Greenline, Lightspeed, Buddi, Tendypos, WooCommerce, and how common each platform is among Canadian **Retailers** are open questions.

## Summary

- Shopify allows licensed Canadian cannabis retail. A **Retailer** must hold a provincial or federal licence, accept orders only in CAD, and use a third-party payment provider rather than Shopify Payments.
- On a Shopify theme, a script running on the **Storefront**'s own pages can read **Products** and add to the **Cart** with no credentials, through the Ajax API. That API tells you whether a **Product** is available but not how many are in stock.
- Getting stock counts, tags, or metafields from the Storefront API needs an access token. A token means some kind of app or channel install on the **Retailer**'s store.
- A Shopify app built for many **Retailers** (public distribution) requires Shopify's approval. An app built for one store (custom distribution) needs no approval, but it installs on only one store, or on several stores that belong to the same Shopify Plus organization.
- Jane's standard integration renders its menu and checkout inside an iFrame on the **Retailer**'s site. Jane's headless APIs, including the Carts API, are limited to Jane partners.
- Dutchie gives out API keys after a review. Building extensions for Dutchie Ecommerce Pro needs a development environment that Dutchie provides to certified agency partners.

## Shopify

### Policy on licensed Canadian cannabis retail

Shopify allows it under conditions. Shopify's Help Center says that to sell cannabis on Shopify in Canada, the merchant confirms that it is "licensed to sell cannabis by the provincial or federal government", that the address in the Shopify admin matches the province or territory it operates from, that it operates where online sale is legal, and that it "will only accept orders in Canadian dollars (CAD)". Shopify may take action against the account, "up to and including termination", if the merchant breaks these commitments. ([Requirements for selling hemp and hemp-derived products in Canada](https://help.shopify.com/en/manual/compliance/legal/hemp/requirements-for-selling-hemp-in-canada))

In Shopify's wording, "hemp" in Canada "comprises both hemp and cannabis products permitted under the Cannabis Act, including CBD and THC products". The steps are to get a licence, agree to the requirements, and learn the federal, provincial, and local laws. ([Considerations for selling hemp products](https://help.shopify.com/en/manual/compliance/legal/hemp/requirements))

Operational constraints for **Retailers** ([Selling hemp products on Shopify](https://help.shopify.com/en/manual/compliance/legal/hemp/selling-hemp)):

- They must "select and apply for a third-party payment provider that supports the sale of hemp products".
- Order and shipping notifications go by email only, because SMS isn't supported for this category.
- In-store sales through Shopify POS can't use "any POS hardware that requires the use of Shopify Payments".

Shopify's Acceptable Use Policy puts the legal burden on the merchant: "You can't use Shopify to do anything that's illegal where you do business." ([Shopify Acceptable Use Policy](https://www.shopify.com/legal/aup))

Provinces add their own conditions. For example, Alberta requires an endorsement from the Alberta Gaming, Liquor and Cannabis Commission (AGLC) and age gating on the website before a licensee sells online. ([AGLC bulletin: Online Sales and Delivery](https://aglc.ca/cannabis-bulletins/online-sales-and-delivery))

### Reading the catalog, details, and stock

**Ajax API, available only on Shopify-hosted themes.** ([About the Shopify Ajax API](https://shopify.dev/docs/api/ajax))

- It "can only be used by themes that are hosted by Shopify", not on a custom (headless) storefront.
- It "is an unauthenticated API. It doesn't require access tokens or a client ID."
- It has "no hard rate limits" but is subject to abuse prevention.
- It can't read customer or order data, or change store data.
- Product responses include at most 250 variants.

The Product endpoint is `GET /{locale}/products/{handle}.js` ([Product API reference](https://shopify.dev/docs/api/ajax/reference/product)). Its response includes:

- title, description (HTML), vendor, type, and tags
- prices and images
- a product-level `available` boolean
- per variant: `available`, `sku`, `barcode`, and `inventory_management`

The documented response has no stock-quantity field.

_Inference:_ the Ajax API needs a **Product** handle, so the **Widget** still needs some way to list the catalog. Options include the Storefront API, or a catalog synced server-side. Listing endpoints were not researched (see Open questions).

**Storefront API, a GraphQL API.** ([GraphQL Storefront API](https://shopify.dev/docs/api/storefront))

Tokenless access (no token at all) covers:

- Products and Collections
- Search
- Cart (read and write)

Tokenless queries have a query complexity limit of 1,000.

These features need a token:

- Product Tags
- Metafields and Metaobjects
- Menu
- Customers

Token types:

- **Public token.** Meant for browsers, where buyers can see it. It is created with `storefrontAccessTokenCreate` on the GraphQL Admin API.
- **Private token.** Meant for servers. It can come from the Headless channel, a delegate token for a custom app, or unauthenticated scopes on an existing access token.

Server-side calls for buyer traffic should send a `Shopify-Storefront-Buyer-IP` header. Without it, Shopify can't tell buyers apart and may throttle requests.

Stock fields on a variant ([ProductVariant](https://shopify.dev/docs/api/storefront/latest/objects/ProductVariant)):

- `availableForSale` and `currentlyNotInStock` are always available.
- `quantityAvailable`, "the sellable quantity of the variant for online sales channels", is marked "Token access required".

_Inference:_ cannabis attributes such as THC or CBD potency are often stored in tags or metafields. If so, reading them through the Storefront API needs a token. The Ajax product endpoint returns tags but not metafields.

### Adding to the Cart from a third-party script

**Ajax Cart API.** `POST /{locale}/cart/add.js` adds one or more variants to the cart "for the current session". `GET /cart.js` reads that cart. ([Cart API reference](https://shopify.dev/docs/api/ajax/reference/cart), [About the Shopify Ajax API](https://shopify.dev/docs/api/ajax))

- Bundled section rendering lets a call return refreshed HTML for up to five theme sections, such as the cart icon. That is how a theme updates its own cart UI after a script adds an item.
- Changes made through the Admin API can take a few seconds to reach the Cart API.
- Repeated failed adds to the same cart are throttled and return HTTP 429.

_Inference:_ the session cart lives in the buyer's browser on the **Storefront**'s domain, so `cart/add.js` only reaches the real **Cart** when it is called from the **Storefront**'s own pages. A Budtender server has no session for it. A **Widget** inside a cross-origin iFrame would have to pass the request to the parent page (for example with `postMessage`) and let the parent page make the call.

**Storefront API cart.** Cart IDs have the form `gid://shopify/Cart/<token>?key=<secret>`. "You must always provide the full ID." Mutations without the key fail. Shopify says "Never expose the `secret` part of the ID … don't include it in … any client-side code." ([Create and update a cart with the Storefront API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage))

The official docs I read don't say whether a Storefront API cart is the same **Cart** the theme shows. Two Shopify staff replies on Shopify's developer forum contradict each other. This is listed under Open questions and is not settled here.

### Install paths

**App distribution.** ([About app distribution](https://shopify.dev/docs/apps/launch/distribution))

| Distribution | Who can install it | Shopify approval | Notes |
| --- | --- | --- | --- |
| Public | Many stores | Required | Must sync certain data with Shopify. Requires registering for the Shopify App Store, which has a one-time fee. |
| Custom | One store, the stores of one Plus organization, or development stores | Not required | Can't charge merchants through Shopify's app billing. |
| Shopify admin-created | One store | — | Can no longer be created for new apps. Existing ones can't use app extensions. |

- The distribution method "can't [be changed] after you select it."
- Private apps were deprecated in January 2022 and converted to custom apps.
- Unpublished public apps, which needed no approval, were deprecated in 2019. So there is no longer a multi-store app that skips review.
- Theme app extensions have a 100 KB Liquid size limit. Custom-distribution apps can request an exception.

_Inference:_ custom distribution doesn't scale past a handful of **Retailers**. Each non-Plus store would need its own custom app. Serving many **Retailers** through one app means public distribution and Shopify's review.

**A path with no app at all.** _Inference:_ the Ajax API needs no credentials. A **Retailer** could paste a Budtender script tag into their theme by editing theme code. That would read **Products** and add to the **Cart** with no Shopify app, no review, and no token. In exchange, the **Retailer** has to edit their theme, and the **Widget** gets no stock counts and no metafields.

Not verified: how theme app extensions and app embed blocks work in detail, the ScriptTag API's current status, whether an app needs a public app URL, and which webhooks a public app must handle. See Open questions.

### Effort on both sides (Shopify)

**Budtender must build and maintain:**

- **With the Ajax API only:**
  - a browser-side Shopify adapter on the **Storefront**'s page that calls `products/{handle}.js`, `cart/add.js`, and `cart.js`
  - a way to list the catalog
  - handling for locale-aware URLs (`window.Shopify.routes.root`)
- **With the Storefront API:**
  - token handling, plus a server-side proxy if a private token is used
  - the `Shopify-Storefront-Buyer-IP` header
  - API versioning (endpoints are versioned, for example `2026-10`)
- **With a public app, additionally:**
  - meeting the App Store review requirements and the mandatory data syncing
  - the app's OAuth installation (token exchange or authorization code grant) ([About app distribution](https://shopify.dev/docs/apps/launch/distribution))

**The Retailer must:**

- Already meet Shopify's cannabis requirements and use a third-party payment provider (see above).
- Then, depending on the path, do one of:
  - paste a script into the theme code (Ajax-only path),
  - install a public app from the App Store, or
  - for a custom app, have it created for their store.
- Keep the setup working through theme changes. _Inference:_ a pasted script may be lost when the **Retailer** switches themes. An app embed would avoid that, but this is unverified.

## Cannabis-specific e-commerce menus

### Jane

Jane's developer portal ([Jane Developers](https://developer.iheartjane.com/)) offers:

- A live-menu path, the Digital Merchandising (DM) SDK and DM API. It covers product and review data, personalized sorting, and sponsored placements, and it "check[s] out through Jane's embedded cart".
- The Roots APIs: Carts, Menu, Store Operations, and External User.
- Webhooks for cart changes.
- Partner APIs for feeds.

For API keys or partner access, Jane points to solutions@iheartjane.com.

From Jane's docs ([Introduction to Jane Roots](https://docs.iheartjane.com/jane-docs)):

- The "traditional method" of integrating Jane with a **Retailer**'s website "is by using our embed script, which renders our storefront in an iFrame on your site. The entire customer flow lives in that frame, including the menu and the checkout flow."
- Roots is the headless option. Its cart APIs can create a cart; add, update, and remove products; get a quote; and complete checkout. Catalog data comes from Jane's Algolia indices and product APIs.
- "Jane Roots is limited to Jane partners."
- Roots assumes the integrator builds and hosts its own application.

_Inference:_ on a **Storefront** that uses Jane's iFrame embed, a **Widget** on the parent page can't reach into Jane's cross-origin iFrame to add to the **Cart**. Reading the catalog or writing to the cart would go through Jane's APIs, which needs a partner relationship with Jane.

**Budtender must:** become a Jane partner and build against the DM or Roots APIs, including Jane's cart and checkout model.
**The Retailer must:** presumably authorize Budtender's access with Jane. The exact mechanics are unverified.

### Dutchie

- Dutchie publishes an API key request form. Keys are issued "after a brief review". ([Request a Dutchie API Key](https://dutchie.com/business/api-key-open-access))
- Dutchie's `@dutchiesdk/ecommerce-extensions-sdk` is for building extensions on the "Dutchie Ecommerce Pro platform". It "provides certified agency partners with type-safe access to platform data, cart management, navigation, and customizable UI components". ([npm: @dutchiesdk/ecommerce-extensions-sdk](https://registry.npmjs.org/@dutchiesdk/ecommerce-extensions-sdk))
  - Its actions include `addToCart`, `removeFromCart`, `updateCartItem`, `showCart`, and data loaders for products.
  - It "requires a Dutchie-provided development environment". Access is requested through partners@dutchie.com.
  - The SDK is in alpha and may have breaking changes.

_Inference:_ Dutchie offers two routes. An extension inside Dutchie Ecommerce Pro gets native cart access but needs partner certification. An API key route needs Dutchie's review.

### Buddi, Tendypos

No primary sources were gathered. See Open questions.

## POS systems with e-commerce (Cova, Greenline, Lightspeed)

No primary sources were confirmed. See Open questions.

## Custom sites (WooCommerce or bespoke)

No platform documentation was gathered.

_Inference from how browsers work, not from a cited source:_

- A script the **Retailer** adds to their own pages runs on the **Storefront**'s origin. It can call that site's own cart endpoints the way the site's buttons do.
- Without a documented API, the **Widget** would have to scrape the catalog out of the page or work from a catalog the **Retailer** sends to Budtender. It would also have to copy the site's add-to-cart request. Both break whenever the site changes.

WooCommerce's specific APIs are listed under Open questions.

## How common each kind is among Canadian Retailers

No primary source was found. The provinces publish lists of authorized cannabis retailers; Health Canada links to them from [Authorized cannabis retailers in the provinces and territories](https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/provinces-territories.html). Those lists don't record which platform each **Storefront** runs on. Market-share claims by vendors are secondary sources and were not used. Measuring this would mean sampling **Storefronts** from the provincial lists and fingerprinting each one, which is its own task.

## Comparison

| Storefront kind | Read catalog and stock | Add to Cart | Access gate | Budtender build | Retailer effort | How common in Canada |
| --- | --- | --- | --- | --- | --- | --- |
| Shopify theme, script only | Ajax API: details plus an `available` boolean, no stock count | Ajax `cart/add.js`, on the Storefront's page | None | Browser adapter and a way to list the catalog | Paste a script into the theme | No primary source |
| Shopify, public app | Storefront API with a token: adds `quantityAvailable`, tags, metafields | Ajax cart, or Storefront API cart (same Cart as the theme unverified) | Shopify App Store approval | App, OAuth, data syncing, review | Install the app | No primary source |
| Shopify, custom app | Same as public app | Same as public app | None, but one store or one Plus organization per app | One app per store | Have the app created for their store | No primary source |
| Jane | DM or Roots APIs | Roots Carts API; default embed is a closed iFrame | Jane partnership | Jane integration | Unverified | No primary source |
| Dutchie | API (keys issued after review) | Dutchie Ecommerce Pro extension SDK | API key review, or certified agency partner | Dutchie integration | Unverified | No primary source |
| Cova, Greenline, Lightspeed, Buddi, Tendypos | Unverified | Unverified | Unverified | Unverified | Unverified | No primary source |
| Custom or WooCommerce | Scrape the page or receive a catalog feed (inference) | Copy the site's own request (inference) | None | One adapter per site, fragile | Paste a script and possibly send a feed | No primary source |

## What this means for the platform decision

These are trade-offs for [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8). This file doesn't make the decision.

- **Shopify first, script-only.**
  - Fastest path. No credentials, no review, no partner approval.
  - No stock counts and no metafields, so the **Widget** can say "available" but not how many.
  - Depends on the **Retailer** editing theme code.
- **Shopify first, as an app.**
  - Gets stock counts and metafields through tokens.
  - Serving many **Retailers** forces public distribution, which means Shopify's approval, App Store registration and fee, and required data syncing.
  - Custom distribution avoids review but needs one app per store.
- **Cart ownership on Shopify.**
  - The theme's Ajax **Cart** must be written from the **Storefront**'s own page.
  - Whether a Storefront API cart is the same **Cart** is unconfirmed. If it isn't, using the Storefront API cart means Budtender takes over the cart UI from the theme. Checkout would still stay with the **Storefront**, because the cart's `checkoutUrl` leads to Shopify's checkout.
  - Shopify says the cart ID's secret key must never be in client-side code, so a Storefront API cart would need Budtender's server to hold the key.
- **Cannabis menus (Jane, Dutchie).**
  - Both gate deep access behind a partnership, certification, or API-key review. That is business-development lead time, not just engineering.
  - Jane's default iFrame embed means a **Widget** on the **Retailer**'s page can't touch the **Cart** without Jane's APIs.
- **Custom sites.**
  - No gate, but each site needs its own fragile integration. They don't scale as a first target.
- **Demo Storefront.**
  - A Shopify development store with the script-only path needs no approvals.
  - _Inference:_ it is the cheapest way to install the **Widget** "the way a real **Retailer** would". Whether a development store is subject to the cannabis requirements is unverified.
- **Unknown market share.**
  - There is no primary-source evidence on which platform most Canadian **Retailers** use. Choosing by reach would need our own sample first.

## Open questions (unverified)

Nothing here is established fact.

1. **Are the Storefront API cart and the theme's Ajax cart the same Cart?**
   - Shopify's cart docs don't say.
   - One Shopify staff reply (January 9, 2026) says a full cart ID taken from the Ajax API on the Online Store, key included, works with Storefront API mutations such as `cartLinesAdd`. ([Shopify developer forum thread](https://community.shopify.dev/t/graphql-storefront-api-get-cart-id-by-customer/22745))
   - Another Shopify staff reply (June 17, 2026) says the two carts are separate, there is "no native sync", and the Ajax cart token "isn't a key you can feed into the Storefront API". ([Shopify developer forum thread](https://community.shopify.dev/t/storefront-cart-api-and-shopify-liquid-themes-cart-how-to-make-them-sync/35172))
   - Next step: test it on a development store.
2. **Theme app extensions and app embed blocks.** How they're installed and turned on by the **Retailer**, and whether they survive theme switches.
3. **ScriptTag API.** Its current status, whether it's deprecated or restricted, and whether it suits a chat **Widget**.
4. **Public URL and webhooks.** Whether a Shopify app needs a publicly reachable app URL for OAuth, and which webhooks a public app must handle. The distribution docs say only that public apps "must sync certain data with Shopify".
5. **Listing products through the Ajax API.** Whether there is a catalog listing endpoint, such as `/products.json` or search suggestions, and what its limits are.
6. **Storefront API tokens without an app.** Whether a non-Plus **Retailer** can issue a Storefront token without installing an app, for example through the Headless channel.
7. **Shopify plan requirements.** Any plan tier needed for these paths, and whether the cannabis requirements apply to development stores.
8. **Dutchie Plus API.** The headless GraphQL endpoint (`plus.dutchie.com/plus/2021-07/graphql`) came from a secondary API directory, not Dutchie's own docs. Its cart and checkout operations, whether it serves Canada, and its terms were not confirmed.
9. **Jane.** Partner terms, what a **Retailer** must authorize, and whether Jane's terms allow a third-party script next to its embed.
10. **Cova, Greenline, Lightspeed, Buddi, Tendypos.** Whether each has public catalog, stock, and cart APIs, a partner program, and terms on third-party embeds. Cova reportedly offers OAuth2 APIs through an onboarding package. That came from a search summary with no fetched primary page.
11. **WooCommerce.** Whether its Store API allows unauthenticated catalog reads and cart writes from the browser, and how cart sessions and nonces work.
12. **Market share.** How common each platform is among Canadian **Retailers**. No primary source was found.
