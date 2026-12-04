import { runTurn } from "./agent/runTurn.js";
import { loadFixture } from "./catalog/loadFixture.js";
import { runGrounding } from "./grounding.js";
import { liveSearch, liveSpeak } from "./llm/openai.js";
import { cacheProductReferenceProvider } from "./product-references/cache.js";
import { hibuddyProductReference } from "./product-references/hibuddy.js";
import { lookupProductReference } from "./product-references/lookup.js";
import { systemClock } from "./reference-cache/memory.js";
import { cacheStrainReferenceProvider } from "./strains/cache.js";
import { strainApiReference } from "./strains/strainapi.js";

const retailer = loadFixture().retailers.find((item) => item.id === "demo");
if (!retailer) {
  console.error("Demo Cannabis is not in the catalog.");
  process.exit(1);
}

const productReference = cacheProductReferenceProvider(hibuddyProductReference(), systemClock);
const strainReference = cacheStrainReferenceProvider(strainApiReference(), systemClock);

const code = await runGrounding({
  env: process.env,
  catalog: retailer.products,
  retailerName: retailer.name,
  log: (line) => console.log(line),
  turn: (message) =>
    runTurn(
      {
        retailerName: retailer.name,
        products: retailer.products,
        messages: [{ role: "user", content: message }],
      },
      { search: liveSearch, speak: liveSpeak, productReference, strainReference },
    ),
  readProductReference: (query) => lookupProductReference(query, productReference),
});

process.exit(code);
