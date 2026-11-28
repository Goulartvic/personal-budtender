# Is StrainAPI fit to be the Strain Reference provider?

Ticket: [01-strainapi-fitness](../issues/01-strainapi-fitness.md)
Researched: 2026-11-27 (local, UTC-7). Live requests were made 2026-11-28 01:43–01:52 UTC from a client routed through Cloudflare's YVR (Vancouver) edge. About 50 requests in total, no bulk paging.

Sources:

- Docs: <https://www.strainapi.com/docs/> (page metadata dated 2026-10-06)
- API Terms: <https://www.strainapi.com/api-terms/> ("Effective date: October 6, 2026 / Last updated: October 6, 2026")
- About: <https://www.strainapi.com/about/>
- Live API: `https://www.strainapi.com/wp-json/strainapi/v1` (each request is quoted where it is used below)

## TL;DR

StrainAPI is usable for Milestone 1 as an **optional, caveated** Strain Reference source, but it is not reliable enough to lean on:

- **The data is rich and evidence-aware.** Detail records carry terpenes, aroma, flavour, type, indica/sativa percent, THC/CBD ranges and effects. They also carry a per-field `evidence` map whose values are limited to `supported`, `reported`, `disputed` or `insufficient_data`. That maps cleanly onto Budtender's confirmed / possible / caveat model.
- **The search endpoint is not a name lookup.** It does unranked, newest-first, substring full-text matching over the whole record, with no fuzzy tolerance. Budtender has to do its own name matching on top of it.
- **Canadian coverage is thin.** The database is small and new: 797 records, the earliest dated early October 2026. Of 8 well-known strain names sold in Canada, only Blue Dream has a record of its own.
- **Operations are fine for low volume but undocumented.** There are no published numeric limits and no rate-limit headers. Latency was 0.2–0.8 s. The live cache headers (`private, no-store`) contradict the docs.
- **Attribution and AI use.** Attribution is "Data provided by StrainAPI", linked to the StrainAPI site. The terms say nothing about LLM or AI use. They do forbid misrepresenting the data's confidence and presenting derived conclusions as StrainAPI's own statements, and both rules bear directly on LLM paraphrasing.

## 1. Detail record shape (`GET /strains/{slug}`)

### Envelope

- Every success response wraps its payload in `data`. Detail: `{"data": {...}}`. Collection and search: `{"data": [...], "pagination": {"page", "per_page", "total", "total_pages"}}`. The docs' example omits the envelope ([docs, Quick start](https://www.strainapi.com/docs/#quick-start)). The envelope was observed via `GET /strains?per_page=5` and `GET /strains/swoon`.

### Fields

The docs' field reference lists these fields: `id`, `name`, `display_title`, `slug`, `url`, `excerpt`, `image`, `breeder`, `genetics`, `type`, `indica_percent`, `sativa_percent`, `seed_type`, `thc`, `cbd`, `terpenes`, `flowering`, `aroma`, `flavor`, `outdoor_harvest`, `plant_structure`, `yield`, `effects`, `evidence`, `published_at`, `updated_at`, `description`, `content_html` ([docs, Field reference](https://www.strainapi.com/docs/#fields)). The live `GET /strains/blue-dream` returned exactly these 28 keys.

Compact records (list and search) omit `display_title`, `outdoor_harvest`, `plant_structure`, `yield`, `effects`, `evidence`, `published_at`, `description` and `content_html`. This was observed by diffing `GET /strains/swoon` against `GET /strains?per_page=5`, and matches [docs, Responses](https://www.strainapi.com/docs/#responses). **Evidence states exist only on detail records**, so a search hit alone never carries confidence.

The table below shows how the ticket's fields of interest look in practice. All observations come from `GET /strains/{blue-dream, blue-dream-muha, swoon, gotti-beltz, lemon-whip-kush}`.

| Topic | Field(s) | Documented type | What was actually observed |
|---|---|---|---|
| Terpenes | `terpenes` | "array — Documented terpene names" | The format is inconsistent. Sometimes it is a proper list (`["Limonene","Linalool",…]` for gotti-beltz). Sometimes it is **one comma-joined string inside the array** (`["Limonene, Beta-Caryophyllene, Myrcene"]` for swoon and blue-dream). Sometimes it is `[]`. Casing and naming vary too: `Beta-Caryophyllene`, `beta-Caryophyllene`, `Pinene`, `alpha-Pinene`. |
| Aroma / flavour | `aroma`, `flavor` | "mixed" | In every one of the 152 records seen this was an array of strings. Usually it is a single free-text string (`["Sweet blueberry compote, candied berries, citrus zest, pine, herbal tea"]`); sometimes it is a tag list (`["Gas","Sugary","Kush","Earthy"]` for secret-fire). |
| Type | `type` | "string/null — Cultivar type classification" | **Free text, not an enum.** Across 152 distinct records seen in list and search results: `Indica-dominant hybrid` (65), `Hybrid` (58), `Sativa-dominant hybrid` (17), `null` (5), `Indica` (2), `Indica-leaning hybrid` (2), `Mostly Indica`, `Sativa-dominant`, and `Disputed (Marketed as Sativa; lineage cataloged as Indica-dominant)`. |
| Indica / sativa % | `indica_percent`, `sativa_percent` | number/null | Mostly `null`. Blue-dream-muha has `40` / `60`. |
| THC / CBD | `thc`, `cbd` | object | Shaped as `{value, min, max, unit:"%"}`. Usually a range goes in `min`/`max` and `value` is `null`. Some records use a single `value` instead: ojos-rojos has `thc: {"value": 21.609, "min": null, "max": null}`, and kiwi-z has `22.28`. Only 3 of the 152 records seen had a non-null `thc.value`. Partial ranges also occur (blue-dream: `cbd: {"min": null, "max": 1}`). Lemon-whip-kush has THC `87–92` %, which is a distillate figure, not a flower figure. |
| Effects | `effects` | object | `{mental: [string], body: [string]}`, free text. The evidence state for effects was `reported` in all 5 detail records. |
| Flowering | `flowering` | object | `{min_days, max_days}`, often both `null`. |
| Freshness | `published_at`, `updated_at` | string/null | ISO-8601. In every inspected record `updated_at` equals `published_at`. |

### Evidence / confidence

- The docs say: "where evidence states are exposed, V1 restricts them to `supported`, `reported`, `disputed`, and `insufficient_data`" ([docs, Field reference](https://www.strainapi.com/docs/#fields)). The docs do not define what each state means.
- The closest thing to a definition is the About page's "Information Standards" list: documented, breeder/source reported, laboratory-reported, community-reported ([about](https://www.strainapi.com/about/)). These categories do not map one-to-one onto the four API states. **The precise meaning of each state is not documented** (not verified).
- Live, `evidence` is a flat object with a fixed set of 17 keys, one state per attribute group, not per value: `breeder`, `genetics`, `type`, `indica_sativa_ratio`, `seed_type`, `thc`, `cbd`, `terpenes`, `flowering_time`, `outdoor_harvest`, `plant_structure`, `yield`, `aroma`, `flavor`, `mental_effects`, `body_effects`, `resin_extraction`. All 5 inspected records had the same 17 keys. The key names don't always match field names: `indica_sativa_ratio` covers `indica_percent`/`sativa_percent`, `flowering_time` covers `flowering`, `mental_effects`/`body_effects` cover `effects`, and `resin_extraction` has no matching field.
- **Evidence and values can disagree:**
  - swoon: `evidence.thc = "reported"`, yet `thc.min/max` are `null`. The 19.85–27.99 % range exists only in the prose `description`.
  - lemon-whip-kush: `evidence.terpenes = "reported"`, yet `terpenes` is `[]`.
  - blue-dream: `evidence.indica_sativa_ratio = "disputed"` while both percents are `null`.
- The terms require keeping these states intact: developers "should preserve the meaning of those states and should not knowingly transform uncertain, disputed, or missing information into a representation of verified fact" ([API terms §10](https://www.strainapi.com/api-terms/)). Misrepresenting the "confidence" of API data is a prohibited use ([API terms §9](https://www.strainapi.com/api-terms/)).

### null vs []

- The docs say: "Missing scalar/object values can be `null`; missing lists can be `[]`. Clients should handle both" ([docs, Responses](https://www.strainapi.com/docs/#responses)). The terms add: "Developers should not assume that missing information means zero, false, absent, or scientifically disproven" ([API terms §10](https://www.strainapi.com/api-terms/)).
- Live, missing numeric data inside an object keeps the object and nulls its members: `thc: {"value":null,"min":null,"max":null,"unit":"%"}`. Missing lists are `[]`. Missing scalars are `null`. A key was never absent in any observed record.

### Trimmed real example

From `GET https://www.strainapi.com/wp-json/strainapi/v1/strains/blue-dream` (2026-11-28 UTC); long text fields are truncated:

```json
{
  "data": {
    "id": 5010,
    "name": "Blue Dream",
    "display_title": "Blue Dream Cannabis Strain",
    "slug": "blue-dream",
    "url": "https://www.strainapi.com/blue-dream/",
    "excerpt": "Blue Dream is an iconic sativa-dominant hybrid cultivar originating from Santa Cruz, Calif…",
    "image": { "url": "https://www.strainapi.com/wp-content/uploads/2026/10/Blue-Dream-strain.jpg", "width": 1024, "height": 1024, "alt": "Blue Dream cannabis strain" },
    "breeder": null,
    "genetics": "Blueberry × Haze",
    "type": "Sativa-dominant hybrid",
    "indica_percent": null,
    "sativa_percent": null,
    "seed_type": "Clone-only original; photoperiod feminized and regular seeds",
    "thc": { "value": null, "min": 17, "max": 24, "unit": "%" },
    "cbd": { "value": null, "min": null, "max": 1, "unit": "%" },
    "terpenes": ["beta-Myrcene, alpha-Pinene, beta-Caryophyllene, limonene"],
    "flowering": { "min_days": 63, "max_days": 70 },
    "outdoor_harvest": "Mid-October",
    "plant_structure": "Tall, vigorous branching architecture with significant stretch and elongated colas",
    "yield": "Indoor: 400–600 g/m²; Outdoor: 600–3,000 g/plant",
    "aroma": ["Sweet blueberry compote, candied berries, citrus zest, pine, herbal tea"],
    "flavor": ["Ripe blueberry, sweet berry, fresh pine, spicy herbal haze"],
    "effects": {
      "mental": ["Cerebral euphoria, creative motivation, clear-headed focus"],
      "body": ["Gentle physical relaxation, somatic tension relief, non-sedating ease"]
    },
    "evidence": {
      "breeder": "insufficient_data", "genetics": "supported", "type": "supported",
      "indica_sativa_ratio": "disputed", "seed_type": "supported", "thc": "supported",
      "cbd": "supported", "terpenes": "supported", "flowering_time": "supported",
      "outdoor_harvest": "supported", "plant_structure": "supported", "yield": "supported",
      "aroma": "supported", "flavor": "supported", "mental_effects": "reported",
      "body_effects": "reported", "resin_extraction": "supported"
    },
    "published_at": "2026-10-30T18:20:44+00:00",
    "updated_at": "2026-10-30T18:20:44+00:00",
    "description": "Blue Dream is a celebrated sativa-dominant hybrid cultivar that originated in Santa Cruz, …",
    "content_html": "<p><strong>Blue Dream</strong> is a celebrated sativa-dominant hybrid cultivar that origin…"
  }
}
```

## 2. How `GET /search?q=` matches

The docs only say it "Searches published strain records and returns compact results" and document only `q` ([docs, Endpoints](https://www.strainapi.com/docs/#endpoints)). Everything below comes from live requests on 2026-11-28 UTC.

- **Search is full text, not by name.** `q=Pink Kush` returned 42 records and `q=Ultra Sour` returned 12. None of them is named Pink Kush or Ultra Sour; they presumably just mention those words somewhere in their text.
- **Matching is per-word substring, ANDed across words, and case-insensitive.**
  - `q=ab` returned **797**, every record in the database, so "ab" matches inside other words.
  - `q=Blue Dr` returned 153 and `q=Blue` returned 155, which fits "dr" matching as a substring.
  - `q=Blue Dream` and `q=blue dream` returned the same 27.
  - This pattern resembles WordPress's default `LIKE '%term%'` search. That is an inference from the observed behaviour, not documented.
- **Results are not ranked by relevance.** The exact record "Blue Dream" came back at **position 12 of 27**. The ids in that result set were strictly descending (5815, 5635, … 4228) and `updated_at` ran from 2026-11-25 down to 2026-10-16, so results look newest-first. For `q=Kush` (399 hits), only 3 of the first 100 results had "Kush" in their name.
- **There is no fuzzy matching.** `q=Blu Dreem` returned 0 and `q=Blue Dreem` returned 0.
- **Partial names** behave like substrings plus full-text matching. `q=Wedding` returned 64 records, of which only "Wedding Fritter" has "Wedding" in its name; no "Wedding Cake" record exists.
- **Slugs are not searchable.** `q=blue-dream` returned 0.
- **Names shared by several records.** One cultivar can appear as several records. `q=Blue Dream` returned "Blue Dream" along with "Blue Dream Muha" and "Blue Dream Buds". Blue-dream-muha's excerpt describes the cultivar "as curated, cultivated, and distributed under the California-rooted Muha Meds label", so it is a brand-specific record (`GET /strains/blue-dream-muha`). Lemon-whip-kush is described as "a terpene-formulated distillate and hybrid oil profile" (`GET /strains?per_page=5`). **Some records describe a brand or product format rather than a Strain.**
- **Paging and parameters.**
  - Search accepts `per_page` (100 worked) and returns `pagination` plus `X-WP-Total` / `X-WP-TotalPages`. Neither is documented for search.
  - `q` must be at least 2 characters: `q=a` and an empty `q` both returned 400 `rest_invalid_param`, and a missing `q` returned 400 `rest_missing_callback_param`.
- **Detail lookup by slug** is case-insensitive (`/strains/Blue-Dream` returned 200). An unknown slug returns 404 `{"code":"strainapi_not_found","message":"Strain not found.","data":{"status":404}}`.

## 3. Coverage of strains commonly sold in Canada

The sample names come from the ticket brief. They are not a sourced Canadian market list (not verified as representative). For each name, I fetched `GET /strains/{guessed-slug}` and ran `GET /search?q={name}&per_page=100`, then scanned the result names.

| Name | Has its own record? | Closest records found |
|---|---|---|
| Pink Kush | **No** (`/strains/pink-kush` returned 404) | 42 full-text hits, none named Pink Kush |
| Ultra Sour | **No** (404) | 12 full-text hits, none related by name |
| Blue Dream | **Yes** (`blue-dream`) | Variants: Blue Dream Muha, Blue Dream Buds |
| GMO | **No** (`gmo` and `gmo-cookies` returned 404) | GMO Blizzard, GMO Empire, GMO Skunk Cake, Astro GMO |
| Wedding Cake | **No** (404) | Wedding Fritter |
| Jean Guy | **No** (404; search returned 0) | none (even `q=Jean` returned 0) |
| Rockstar | **No** (404; search returned 0) | none |
| MAC 1 | **No** (`mac-1` and `mac` returned 404) | MAC Cheese Berry (only the first 100 of 102 hits were scanned) |
| OG Kush (extra check) | **No** (404) | none named OG Kush in the first 100 of 396 hits |

- **Database size:** `X-WP-Total: 797` on `GET /strains?per_page=5`.
- **Age:** the earliest timestamp seen in any record was `updated_at` 2026-10-05; swoon's `published_at` is 2026-10-06, the same date as the docs and terms. This suggests the database launched in early October 2026 (inference).
- **Market focus:** none of the 152 distinct records seen across my requests mentions Canada in its `excerpt`. Breeders seen are US brands such as Cresco Labs, Raw Garden and Muha Meds. The dataset appears US-weighted (inference from the sample, not verified across the whole database).

## 4. Limits, errors, throttling, latency, update cadence

- **Documented limits.** The docs promise only "reasonable request limits" and say "Exact public usage limits and access policies may evolve … Do not design an application around an assumed unlimited request rate" ([docs, Request limits](https://www.strainapi.com/docs/#limits)). The terms say StrainAPI "may apply technical request limits, throttling … [and] may adjust request limits", and that apps should "Avoid excessive concurrency" and "Respond appropriately to HTTP errors, throttling, or other service signals" ([API terms §8](https://www.strainapi.com/api-terms/)). StrainAPI may also "restrict, throttle, suspend, or terminate API access" ([§16](https://www.strainapi.com/api-terms/)). **No numeric limit is published anywhere.**
- **Observed throttling.** Across about 50 requests, none returned 429, and no `Retry-After`, `X-RateLimit-*` or `RateLimit-*` header appeared. The real limit and its 429 shape are **not verified**.
- **API key.** Live responses include `vary: X-StrainAPI-Key, Origin` and `access-control-allow-headers: Accept, Content-Type, X-StrainAPI-Key`. The docs say "No API key is currently required" ([docs, Quick start](https://www.strainapi.com/docs/#quick-start)), and the terms invite contact for "higher-volume access" ([§23](https://www.strainapi.com/api-terms/)). An optional key tier probably exists or is planned (inference, **not verified**).
- **Response headers** (`GET /strains?per_page=5`):

  ```
  content-type: application/json; charset=UTF-8
  x-strainapi-version: v1
  x-wp-total: 797
  x-wp-totalpages: 160
  cache-control: private, no-store
  access-control-allow-origin: *
  access-control-allow-methods: GET, OPTIONS
  access-control-expose-headers: X-WP-Total, X-WP-TotalPages, X-StrainAPI-Version
  server: cloudflare
  cf-cache-status: DYNAMIC
  ```

  The docs claim `Cache-Control: public, max-age=60, s-maxage=300` ([docs, CORS & caching](https://www.strainapi.com/docs/#cors)), but live responses send `private, no-store`, and Cloudflare reports `DYNAMIC` (not cached at the edge). The detail endpoint sends the same cache headers and no `X-WP-Total`.
- **Errors** use the WordPress REST error shape `{code, message, data:{status, …}}`. The docs warn "Do not build against the example error-code string" and recommend relying on the HTTP status ([docs, Errors](https://www.strainapi.com/docs/#errors)). Observed:
  - 400 `rest_missing_callback_param` when `q` is missing.
  - 400 `rest_invalid_param` for `q` shorter than 2 characters, `per_page=0`, `per_page=500` or `page=0`.
  - 404 `strainapi_not_found` for an unknown slug.
  - 404 `rest_no_route` for an unknown path.
  - `page=999` returns 200 with an empty `data` and `pagination.total: 0`, so the total is misreported past the last page.
- **Latency.** Total request time was 0.20–0.76 s for API calls (curl `time_total`, single requests from the YVR edge). Detail lookups were typically 0.2–0.4 s; multi-word searches took up to about 0.76 s.
- **Update cadence.** Nothing is documented beyond "Records may change as the database is updated" ([docs, Quick start](https://www.strainapi.com/docs/#quick-start)) and "StrainAPI records may be corrected, expanded, or otherwise updated" ([API terms §5](https://www.strainapi.com/api-terms/)). Live, the three newest records were published 2026-11-27 at 16:32, 17:30 and 18:31 UTC (`GET /strains?per_page=5`), so **new records are being added roughly hourly**. In every record inspected, `updated_at` equalled `published_at`, so how often existing records get corrected is **not verified**.
- **Availability.** "The free API is provided without a guaranteed service-level agreement" ([API terms §15](https://www.strainapi.com/api-terms/)).
- **Versioning.** Breaking changes go to a new version "where reasonably practicable". New optional fields may appear without notice, and integrations should "tolerate additional fields" ([API terms §14](https://www.strainapi.com/api-terms/); [docs, Versioning](https://www.strainapi.com/docs/#versioning)).

## 5. Attribution, and use with an LLM

- **When attribution is required.** "When StrainAPI data is publicly displayed to users, you must provide attribution to StrainAPI where reasonably practical" ([API terms §4](https://www.strainapi.com/api-terms/)).
- **Exact wording.** "The preferred attribution is: **Data provided by StrainAPI**". "The attribution should link to the StrainAPI website when the medium reasonably supports hyperlinks" ([API terms §4](https://www.strainapi.com/api-terms/)). The site is `https://www.strainapi.com/`.
- **No implied endorsement.** Apps "may accurately state that [they use] StrainAPI" but must not suggest sponsorship or partnership ([API terms §4, §13](https://www.strainapi.com/api-terms/)). Removing or concealing attribution, or "Falsely represent[ing] StrainAPI data as data independently collected or verified by you", is not allowed ([API terms §6](https://www.strainapi.com/api-terms/)).
- **Commercial use** is permitted ([API terms §2](https://www.strainapi.com/api-terms/)).
- **LLM / AI use.** The API terms, docs and about page contain **no clause mentioning AI, LLMs, models, training or generated content**. I checked this by reading all three pages and grepping them for those terms. The general site Terms of Use were not checked (**not verified**). Three clauses still constrain an LLM-written answer:
  - §20: "If your application materially changes, interprets, combines, or derives conclusions from StrainAPI data, you should avoid presenting those conclusions as statements made or verified by StrainAPI unless they actually originate from StrainAPI."
  - §9 prohibits misrepresenting "the source, meaning, confidence, or ownership of API data".
  - §11: the data is "not medical advice", and "You are responsible for how your application presents and uses StrainAPI data".
- **Feeding the API's data to an LLM** (processing rather than displaying it) is not addressed. The nearest permission is §6: storing or processing "the subset of data reasonably necessary to provide their intended functionality".

## Implications for Budtender

### `StrainReferenceProvider` interface

- The interface needs two operations: **find candidates by name** and **get one by id**.
  - The StrainAPI adapter implements "find" as `GET /search?q=` followed by its own name comparison over the results. The API's ordering is meaningless for relevance, so the adapter must ask for `per_page=100` (or several pages) and never take the first result.
  - "Get" is `GET /strains/{slug}`. Use the slug as the provider-local id.
- **Normalize at the seam** so the rest of Budtender never sees StrainAPI quirks:
  - split comma-joined `terpenes`, `aroma` and `flavor` strings;
  - normalize terpene names;
  - keep `type` as free text, or map it to a small vocabulary with an `unknown` fallback;
  - represent THC/CBD as either a single value or a range, either end of which may be missing;
  - map the 17 evidence keys onto Budtender's attribute names.
- **Every attribute carries its own evidence state.** If the evidence says `supported`/`reported` but the value is `null` or `[]`, treat the attribute as missing. Never fill it from `description` prose; that would be the Budtender Agent stating something no structured field returned.
- **Keep three outcomes separate:**
  - "not found": a 404 `strainapi_not_found`, or no name match;
  - "bad input": a 400, including queries shorter than 2 characters, which the adapter should short-circuit itself;
  - "provider unavailable": a network error, 5xx or 429.
  The Budtender Agent must say "I couldn't check" rather than "no such strain" when the provider is unavailable.
- **Be tolerant.** Ignore unknown fields, and key on HTTP status rather than error `code` strings. The fixture provider should reproduce the quirks above (joined strings, contradictory evidence, the `[]`/`null` mix) so tests exercise the normalizer.
- Pass along `url` and `updated_at` for each Strain Reference so the reply can link to the record and show how fresh it is.

### Match policy (feeds ticket 05)

- **`confirmed`** only when exactly one record's normalized `name` equals the normalized Product or query name. Normalize case, whitespace, punctuation and `#`. Never accept a substring, a search hit or a fuzzy match, because full-text hits are often unrelated (42 "Pink Kush" hits, none of them Pink Kush).
- **`possible`** when the names overlap without being equal, either as tokens or as prefix/contains. Examples: "Wedding Fritter" for "Wedding Cake", the GMO derivatives for "GMO", or several records sharing a base name. The Budtender Agent should ask, or caveat.
- **`none`** when nothing equals or overlaps. Misspellings fall here because StrainAPI has no fuzzy matching. Any typo tolerance Budtender adds on its own side can produce at most `possible`.
- **Brand or format records** (for example "Blue Dream Muha", or distillate profiles like lemon-whip-kush) describe a product line, not the Strain. Policy should never match them to a Retailer Product unless the Product is that brand. Even a `confirmed` Match never overrides the Product's own attributes: StrainAPI's THC ranges describe other batches, other markets or other forms. This follows from the glossary rule that the Retailer is the authority on its Products.
- **What a confirmed Match can say plainly:** even with a `confirmed` Match, only attributes whose evidence is `supported` should be stated without a caveat. `reported` needs a "reported" qualifier. `disputed` needs a "sources disagree" qualifier. `insufficient_data` should not be stated at all. Effects were `reported` in every record seen and are close to medical claims, so align with ticket 02 (compliance) before surfacing them.
- **Plan for frequent `none` results for Canadian staples.** The reply path for "I don't have reliable reference information for X" is the common case, not an edge case (only 1 of the 8 sampled names had a record).

### Caching

- **Caching is allowed and encouraged**, with refreshes "at reasonable intervals" ([§5](https://www.strainapi.com/api-terms/)). The live `Cache-Control: private, no-store` contradicts the docs and can't be relied on as a TTL source, so Budtender must pick its own TTL.
- **Recommendation for Milestone 1:** an in-process cache keyed by slug for detail records and by normalized query for search, with roughly a 24-hour TTL. Cache "not found" results for a shorter time, because records are added hourly. Don't cache provider-unavailable results.
- **No full mirror or sync job.** The database is small (797 records, 8 pages at `per_page=100`), but §5 and §6 forbid maintaining "a substantially complete independent copy … as a substitute for StrainAPI". Whether an internal-only full sync is allowed is ambiguous. Treat it as needing written permission ([§23](https://www.strainapi.com/api-terms/)) and **not verified**.
- **Rate behaviour is unknown.** The adapter should back off on 429 or 5xx, honour `Retry-After` if it ever appears, and avoid parallel fan-out. A single customer turn needs at most one search call plus one or two detail calls.

### Attribution

- Whenever a reply includes any StrainAPI-derived fact, the test chat shows **"Data provided by StrainAPI"** linked to `https://www.strainapi.com/`. The record's own `url` is a good extra link.
- Keep StrainAPI facts visually and textually separate from Retailer facts. This feeds the "How the test chat shows sources" fog item and ticket 03.
- **Agent rules (ticket 07) should forbid:**
  - presenting LLM-synthesized conclusions as "according to StrainAPI" unless the field actually says so (§20);
  - upgrading `reported`/`disputed` values to fact (§9, §10);
  - implying StrainAPI endorses the Retailer (§4, §13).

### Not verified (open)

- Actual numeric rate limits and what a throttled response looks like.
- Whether an `X-StrainAPI-Key` tier exists and what it grants.
- Precise definitions of the four evidence states.
- How often existing records are corrected.
- Whether search is always newest-first.
- Canadian coverage beyond the 9 names sampled.
- Anything in StrainAPI's general (non-API) Terms of Use, including any AI/LLM clause.
