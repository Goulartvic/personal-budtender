# What a Shopify app that installs the Widget requires, and how app embed blocks install it

Research for [issue #16](https://github.com/Goulartvic/personal-budtender/issues/16), feeding the platform decision in [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8). It follows on from [storefront-platforms.md](https://github.com/Goulartvic/personal-budtender/blob/research/storefront-platforms/docs/research/storefront-platforms.md) ([issue #5](https://github.com/Goulartvic/personal-budtender/issues/5)), which it doesn't repeat. Researched 2026-12-03.

**How to read this.** Every statement of fact cites the primary source it came from. Statements marked _Inference_ are reasoning from the cited facts, not something a source says. Anything I couldn't confirm is in [Open questions](#open-questions-unverified) and is not stated as fact anywhere else. This file doesn't make the platform decision; that is issue #8.

## Summary

- **A script the Retailer pastes into the theme needs nothing from Shopify:** no app, no URL, no review, no webhooks, no fee. It is also the only path Shopify forbids for App Store apps, which must not ask merchants to edit theme code.
- **App embed blocks are the supported way for an app to put a floating Widget on a Storefront.** Shopify hosts the script on its CDN. The Retailer installs the app, then turns the embed on in the theme editor (or clicks a deep link the app gives them) and saves. App embeds work on vintage and Online Store 2.0 themes.
- **A theme app extension can't ship on its own.** Shopify's extension-only apps (no developer-hosted backend) don't include theme app extensions, so the app needs a normal `application_url`. Whether that URL must actually answer for the embed to work is unverified.
- **Public distribution forces a public URL.** App Store requirements include OAuth straight after install, a redirect to an embedded admin UI, and the three mandatory compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) at an HTTPS endpoint or a Pub/Sub or EventBridge destination. It also needs Shopify review and a one-time $19 USD App Store registration.
- **Custom distribution needs no review, no fee, and no compliance webhooks.** But from **December 8, 2026**, a custom app installed on a store *outside your organization* that uses an app embed must declare every server the Widget calls in `allowed_sources`. Those entries must be HTTPS or WSS origins, and `localhost` and IP addresses aren't allowed. Such an app also needs an IP allowlist. A custom app installed only on stores inside your own organization, such as a development store used as the **Demo Storefront**, is exempt from the declaration.
- **The ScriptTag API is legacy.** It works only with vintage themes, and App Store apps that integrate with a theme must use theme app extensions instead.

## Shopify app requirements

### Publicly reachable app URL

- Every app's `shopify.app.toml` must set `application_url`, "the URL of your app", and `embedded`. For an extension-only app the CLI fills in `https://shopify.dev/apps/default-app-home`. ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration))
- `redirect_urls` is required, and "you must include at least one redirect URL before making your app public". ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration))
- In development, `automatically_update_urls_on_dev` rewrites the app URL and redirect URLs on `shopify app dev`, which "is useful when using the built-in tunnel for development". ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration))
- Apps built with Shopify CLI install through **Shopify managed installation**. The merchant installs the app and approves the access scopes. Shopify then issues a short-lived ID token, and the app's backend exchanges it for an access token. "The access token stays on your backend and is never exposed to the browser." The app doesn't implement OAuth callback routes itself. ([Authentication for apps built with Shopify CLI](https://shopify.dev/docs/apps/build/authentication-authorization/app-installation))
- Expiring offline access tokens are "required for public apps that call the GraphQL Admin API, and for every app created on or after December 1, 2026". ([Authentication for apps built with Shopify CLI](https://shopify.dev/docs/apps/build/authentication-authorization/app-installation))
- An **app proxy** lets the **Storefront** call the app's server from the store's own domain. Its `url` must be an HTTPS URL, or a path appended to `application_url`. ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration)) _Inference:_ Shopify fetches the proxied URL from its own servers, so an app proxy needs a publicly reachable backend.

**Extension-only apps.** "Extension-only apps are made up entirely of extensions, so you can host them on Shopify with no developer-hosted backend." They "can only be installed with custom distribution". The list of extensions they can include covers Admin, App Home, Checkout, Customer accounts, Flow, and POS extensions. It doesn't include theme app extensions. ([Build an extension-only app](https://shopify.dev/docs/apps/build/app-extensions/build-extension-only-app)) A Shopify staff reply on the developer forum (July 30, 2026) says the same thing directly: "To retain the Theme App Extension, the overall app needs to use the standard app architecture with a developer-hosted runtime/application URL. Custom distribution doesn't change that requirement." ([Shopify developer forum thread](https://community.shopify.dev/t/is-theme-app-extension-supported-in-a-fully-extension-only-custom-distribution-app/36431)) The forum is not official documentation, but the staff reply matches the docs.

**Network access declarations (new).** From December 8, 2026, `allowed_sources` is required "for public apps, and for custom apps that you install on stores outside your organization", if the app uses a theme app extension block or app embed, script tags on the online store, an app proxy, the `write_themes` scope, or certain web pixels. ([Declare your app's network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access))

- List "every external server that your app's code loads from or sends requests to on the online store", including `wss://` origins for WebSockets. Files in the extension's `assets` folder and the app proxy URL don't need entries. ([Declare your app's network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access))
- Each source must be "a lowercase HTTPS or WSS origin". "Don't use IP addresses, `localhost`, Shopify domains, or a domain that many owners share." ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration))
- Timeline. Public apps: from December 8, 2026, Shopify rejects deploys and App Store submissions without the declaration; from January 1, 2027, it delists them and blocks new installs. Custom apps installed outside your organization: deploys are rejected from December 8, 2026, and installs outside the organization are blocked from January 1, 2027. ([Changelog, November 19, 2026](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store))
- Exempt: "Custom apps that you install only on stores within your organization" and "Apps that merchants create in the Dev Dashboard or in the Shopify admin". ([Changelog, November 19, 2026](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store))

_Inference:_ a **Widget** shipped by an app embed in a public app, or in a custom app installed on a real **Retailer**'s store, can only call the Platform API at an HTTPS origin on a domain Budtender owns. It can't call `localhost`. In practice that means a hosted Platform API.

**IP allowlist.** "Custom apps that you install on stores outside your organization need an IP allowlist." If the app makes no Admin API requests with its own tokens, it can block all addresses to meet the requirement. ([Build an extension-only app](https://shopify.dev/docs/apps/build/app-extensions/build-extension-only-app))

### Mandatory webhooks

- Shopify requires mandatory compliance webhooks "for apps listed on the Shopify App Store". "Any app that you distribute through the Shopify App Store must respond to data subject requests, regardless of whether the app collects personal data." ([Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance))
- The three topics are `customers/data_request`, `customers/redact`, and `shop/redact`. The app must accept `POST` with a JSON body, return `401 Unauthorized` for an invalid HMAC, acknowledge with a 2xx status, and complete the action within 30 days. "If you don't provide URLs for the mandatory compliance webhooks … your app will be rejected." ([Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance))
- Endpoints can be HTTPS ("a valid SSL certificate"), Google Pub/Sub (`pubsub://…`), or Amazon EventBridge (`arn:aws:events:…`). ([Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance))
- `shop/redact` arrives 48 hours after uninstall, and the app must delete all of that store's Merchant Data within 30 days. ([Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance))
- The TOML reference says the compliance topics "are required topics to subscribe to for all apps distributed in the Shopify App Store". ([App configuration](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration))

_Inference:_ the docs tie the compliance webhooks to App Store distribution, so a custom-distribution app doesn't need them. No other webhook was named as mandatory in the pages I read.

### App Store review and listing requirements that matter here

From [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements):

- 2.2.1: "Apps that don't use or need any Shopify APIs are not permitted."
- 2.2.2 and 2.2.3: the app must provide "a consistent embedded experience" in the Shopify admin and use the latest App Bridge.
- 2.3.2 and 2.3.3: the app "must immediately authenticate using OAuth before any other steps occur" and "must redirect merchants to the user interface (UI)" after accepting permissions.
- 1.1.1: an embedded app must work without third-party cookies or local storage.
- 5.1.1: "If your app modifies the merchant's theme, you need to use theme app extensions. You or merchants should not make any code changes to the theme."
- 5.1.3: the app must have detailed setup instructions for its app embeds and app blocks. A deep link is "strongly recommend[ed]".
- 5.5.4 lists cannabis among the "high risk products" that apps may not sell, but it sits under the product-sourcing (dropshipping) category. _Inference:_ it doesn't apply to a chat **Widget**. Whether App Review has a separate policy on apps that serve cannabis merchants is unverified.

"The Shopify App Review team can reject an app at their discretion if it doesn't meet the set standards." ([App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements))

_Inference:_ to pass these checks, a public app needs a hosted backend that does token exchange and serves an embedded admin page, so it needs a public URL.

### Fees

- Public distribution "requires registering for the Shopify App Store, which has a one-time fee". ([About app distribution](https://shopify.dev/docs/apps/launch/distribution))
- The fee is "$19 USD per Partner account". "Registration isn't required if you're only developing custom apps for a single merchant." ([Revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share))
- Revenue share is 0% on the first $1,000,000 USD of lifetime gross app revenue and 15% above it. All billing has a 2.9% processing fee. ([Revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share))
- Custom-distribution apps "can't charge merchants through Shopify's app billing system". ([About app distribution](https://shopify.dev/docs/apps/launch/distribution))

### Custom distribution, compared

From [About app distribution](https://shopify.dev/docs/apps/launch/distribution):

| | Public | Custom |
| --- | --- | --- |
| Stores | Many | One store, several stores in one Plus organization, or development stores |
| Approval | Yes | No |
| Auth | Token exchange (embedded) or authorization code grant | Same |
| Limits | "Must sync certain data with Shopify" | Can't use Shopify's app billing |

The distribution method can't be changed after it's chosen. Theme app extensions in custom apps can request an exception to the 100 KB Liquid size limit. ([About app distribution](https://shopify.dev/docs/apps/launch/distribution))

What a custom-distribution app still needs, from the sources above:

- an `application_url`, because a theme app extension can't live in an extension-only app
- `allowed_sources` and an IP allowlist if installed outside our organization

It doesn't need review, the App Store fee, or the compliance webhooks.

## Theme app extensions and app embed blocks

### What they are

- A theme app extension is "a bundle of app blocks, app embed blocks, assets, and snippets". ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- Merchants don't edit theme code. The app gets "asset hosting on the Shopify CDN" and can "deploy your app at the same time to all online stores that use it". ([About theme app extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions))
- "All files inside the `assets/` folder are automatically served from Shopify's CDN." ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- Size limits: all files 10 MB and Liquid 100 KB, both enforced. JavaScript referenced by the schema has a suggested limit of 10 KB compressed. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- Blocks can't render on checkout pages, and they have no access to `content_for_header` or `content_for_layout`. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))

### App embed blocks, the fit for a floating Widget

- "Apps that don't have a UI component, or that add floating or overlaid elements, extend themes using app embed blocks." Shopify injects them before the closing `</head>` or `</body>` tag, through the `target` setting `head`, `compliance_head`, or `body`. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- The Help Center's example of an app embed is "a chat bubble app that appears in the corner of your store". ([Extending themes with apps](https://help.shopify.com/en/manual/online-store/themes/theme-structure/extend/apps))
- "App embed blocks are supported in vintage and in Online Store 2.0 themes, because they don't rely on sections or JSON templates." They only have access to "the Global Liquid scope for the page on which they're rendered". ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- `enabled_on` and `disabled_on` limit an embed to specific templates. "App embed blocks allow you to only load scripts on specific pages, which isn't possible with the `ScriptTag` object." ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- App blocks, the inline kind, need theme sections that support app blocks, which in practice means Online Store 2.0 JSON templates. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration), [Extending themes with apps](https://help.shopify.com/en/manual/online-store/themes/theme-structure/extend/apps))

### What the Retailer clicks

- "By default, app embed blocks are deactivated after an app is installed. Merchants need to activate app embed blocks in the theme editor, from Theme Settings > App embeds." ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- Help Center steps:
  1. Online Store.
  2. Edit theme.
  3. Optionally, pick a market.
  4. Click the App embeds icon.
  5. Toggle the embed on.
  6. Optionally, open its settings.
  7. Save.

  Sidekick can also turn an embed on. ([Extending themes with apps](https://help.shopify.com/en/manual/online-store/themes/theme-structure/extend/apps))
- An app can skip the navigation with a deep link: `https://<myshopifyDomain>/admin/themes/current/editor?context=apps&template={template}&activateAppId={api_key}/{handle}`. The **Retailer** previews the embed and then saves. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))
- "If you … later change your published theme, then you'll need to re-activate those apps in your new theme as they won't be active by default." ([Extending themes with apps](https://help.shopify.com/en/manual/online-store/themes/theme-structure/extend/apps))
- An app can detect whether its embed is on by reading `settings_data.json` through the Asset API with `read_themes`, which works from the backend. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration))

### Can a theme app extension alone, with no hosted backend, ship the Widget script?

The script itself, yes. Everything around it, no.

- **The script can be fully Shopify-hosted.** The Widget's JavaScript and CSS go in `assets/`, and Shopify serves them from its CDN and deploys them to every store. ([Theme app extension configuration](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration), [About theme app extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions))
- **The app around it can't be extension-only.** Theme app extensions aren't on the extension-only list, so the app needs a normal `application_url` (see [Publicly reachable app URL](#publicly-reachable-app-url)).
- **The Widget still calls the Budtender Agent,** which runs on the Platform API, a backend. For a public app, or a custom app installed outside our organization, that API must be declared as an HTTPS origin in `allowed_sources`, and `localhost` isn't allowed (see [Network access declarations](#publicly-reachable-app-url)).
- **Stock counts can come from Liquid without a token,** but only for the **Products** on the page being rendered. The Liquid `variant` object has `inventory_quantity`, "the inventory quantity of the variant". ([Liquid variant object](https://shopify.dev/docs/api/liquid/objects/variant)) _Inference:_ an app embed has the page's global Liquid scope, so on a product page it can write the current **Product**'s stock counts into the page for the **Widget** to read. Catalog-wide stock still needs the Storefront API token from issue #5's research.

## ScriptTag API (legacy)

- "A script tag represents remote JavaScript code that is loaded into the pages of a shop's storefront or the Order status page of checkout." Its `src` is "the URL to the remote script". If `cache` is true, Shopify's CDN caches the script for 15 minutes. ([ScriptTag, GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql/latest/objects/ScriptTag))
- Using it needs the `read_script_tags` scope; creating script tags uses `scriptTagCreate`. ([ScriptTag, GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql/latest/objects/ScriptTag))
- "If your app integrates with a Shopify theme and you plan to submit it to the Shopify App Store, you must use theme app extensions instead of Script tags. Script tags can only be used with vintage themes." ([ScriptTag, GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql/latest/objects/ScriptTag))
- The old "script-tag-legacy" docs URL now serves the theme app extensions overview. ([shopify.dev/docs/apps/build/online-store/script-tag-legacy](https://shopify.dev/docs/apps/build/online-store/script-tag-legacy))
- Script tags are in scope for the network access declaration. ([Declare your app's network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access))

_Inference:_ ScriptTag needs an installed app, because it is created through the Admin API with an access token. It also needs the script hosted at a URL customers' browsers can load, and it doesn't work on Online Store 2.0 themes such as Dawn, Shopify's reference 2.0 theme. It has the costs of an app without the reach of an app embed.

## A script the Retailer pastes into the theme

- The Help Center describes "Apps added to theme code": the merchant gets onboarding instructions "that include editing your own code", or pastes the code into a Custom Liquid section in the theme editor if the theme has one. ([Extending themes with apps](https://help.shopify.com/en/manual/online-store/themes/theme-structure/extend/apps))
- App Store apps may not rely on this: "You or merchants should not make any code changes to the theme." ([App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements), 5.1.1)
- Apps that merchants create themselves, and code with no app at all, aren't covered by the network access declaration. ([Changelog, November 19, 2026](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store))

_Inferences:_

- With no app, there is no install, no token, no webhooks, no review, and no fee.
- Pasted into Liquid, the snippet can read the current page's `inventory_quantity` the same way an app embed can. In the browser it only has the Ajax API, which gives no stock counts (issue #5).
- A theme switch drops the snippet, just as it drops app embeds.

## Comparison

"Public URL" means a URL that Shopify or Shopify's rules require. It doesn't cover whether customers' browsers can reach the Platform API, which every path needs once the **Widget** is live for real customers.

| Install path | Needs public URL | Needs review | Needs webhooks | Gives stock counts | Retailer effort |
| --- | --- | --- | --- | --- | --- |
| Paste script into theme | No | No | No | Current page only, through Liquid. The browser Ajax API has none. | Edit theme code or a Custom Liquid section. Redo after a theme switch. |
| App embed, custom app | An `application_url` is needed. Whether it must be reachable is unverified. Outside our organization, the Platform API must be a declared HTTPS origin (no `localhost`) from Dec 8, 2026. | No | No | Current page through Liquid, or the catalog through a Storefront API token the app obtains | Open a custom install link, approve scopes, toggle the embed or click a deep link, save |
| App embed, public app | Yes: an OAuth/embedded admin backend, HTTPS compliance webhooks (or Pub/Sub or EventBridge), and declared HTTPS `allowed_sources` | Yes, plus $19 USD registration | Yes: 3 compliance topics | Same as custom app | Install from the App Store, toggle the embed or click a deep link, save |
| ScriptTag | Yes: the script `src` is a remote URL, and an installed app is needed to create the tag | Not allowed for App Store apps that integrate with themes | Only if public (compliance topics) | Through the app's token only. The browser script has no Liquid. | Install the app. Works only on vintage themes. |

## What this means for the platform decision

These are trade-offs for [issue #8](https://github.com/Goulartvic/personal-budtender/issues/8), not a decision.

- **Milestone 2, local and CI.** Two paths stay off the public internet as far as Shopify's rules go:
  - a pasted script on the **Demo Storefront**
  - an app embed in a custom app installed on a development store inside Budtender's own organization, which is exempt from the network access declaration

  Both still depend on the open question of whether a Shopify **Storefront** page can call a local Platform API.
- **Real Retailers on Shopify.** Every app path needs a hosted Platform API:
  - Custom distribution, from December 8, 2026: `allowed_sources` bans `localhost` and IP addresses.
  - Public distribution: the compliance webhooks, the OAuth and embedded admin requirements, and the same `allowed_sources` rule.
  - So "Shopify app" and "production hosting" arrive together.
- **App embeds beat ScriptTag** for a chat **Widget**:
  - They work on both theme generations.
  - Shopify hosts the script.
  - They can be limited to specific templates.
  - The **Retailer** turns them on with one toggle or a deep link.
- **The paste path is the cheapest to build but the most work for the Retailer.** It can't become the onboarding of a future App Store app, because of requirement 5.1.1.

## Open questions (unverified)

Nothing here is established fact.

1. **Must `application_url` be reachable for an app embed to work?** The app needs one, but I found no doc saying the embed fails if the URL is down or set to a placeholder. Managed installation redirects the merchant to the app's UI after install, so an unreachable URL would at least break that page.
2. **Running a custom app on a development store without a tunnel.** `shopify app dev` uses a built-in tunnel, which is a public URL. I didn't fetch the CLI docs on running against `localhost` without a tunnel, or how webhooks and app proxies behave then.
3. **Can a Shopify Storefront page call a local Platform API?** That is, an HTTPS `*.myshopify.com` page calling `http://localhost` from the developer's own browser. Browser mixed-content and Private Network Access rules weren't researched. It's also unconfirmed whether Shopify enforces `allowed_sources` at runtime, for example through a Content-Security-Policy. The docs mention a "Network access testing preview".
4. **What the Retailer clicks to install a custom-distribution app.** I didn't fetch the install-link flow from the Dev Dashboard, or whether an organization can have several single-store custom apps for different **Retailers**.
5. **ScriptTag on Online Store 2.0 themes.** The docs say script tags "can only be used with vintage themes". Whether Shopify actively blocks them on 2.0 themes or just doesn't support them wasn't checked.
6. **Storefront API token for an app embed.** Whether the app must create the token through `storefrontAccessTokenCreate` from its backend, and whether an app embed can get it another way (such as app-owned metafields written at install), wasn't researched.
7. **Cannabis-specific App Review policy.** Only the dropshipping requirement (5.5.4) names cannabis. Whether App Review treats an app whose purpose is serving cannabis **Retailers** differently is unknown.
8. **Other mandatory webhooks.** No webhook other than the three compliance topics was named as mandatory in the pages I read. `app/uninstalled` and any data-sync requirements behind "Must sync certain data with Shopify" weren't checked.
