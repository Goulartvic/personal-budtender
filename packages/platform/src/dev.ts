import { serve } from "@hono/node-server";
import { createApp } from "./api/app.js";
import { runTurn } from "./agent/runTurn.js";
import { startApi } from "./listen.js";
import { liveSearch, liveSpeak } from "./llm/openai.js";
import { cacheProductReferenceProvider } from "./product-references/cache.js";
import { hibuddyProductReference } from "./product-references/hibuddy.js";
import { systemClock } from "./reference-cache/memory.js";
import { cacheStrainReferenceProvider } from "./strains/cache.js";
import { strainApiReference } from "./strains/strainapi.js";

const productReference = cacheProductReferenceProvider(hibuddyProductReference(), systemClock);
const strainReference = cacheStrainReferenceProvider(strainApiReference(), systemClock);

try {
  startApi({
    env: process.env,
    listen(port) {
      const app = createApp({
        runTurn: (input) =>
          runTurn(input, { search: liveSearch, speak: liveSpeak, productReference, strainReference }),
      });
      serve({ fetch: app.fetch, port }, (info) => {
        console.log(`API listening on ${info.port}`);
      });
    },
  });
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
