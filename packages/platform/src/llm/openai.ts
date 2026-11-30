import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateText, Output, stepCountIs, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { searchPrompt } from "../agent/searchPrompt.js";
import type { SearchResult } from "../agent/runTurn.js";
import { searchCatalog } from "../catalog/searchCatalog.js";
import type { ChatMessage, Product } from "../catalog/product.js";

const modelId = "gpt-6.1-terra";

const searchAnswer = z.union([
  z.object({
    intent: z.literal("alert"),
    reasons: z.array(z.enum(["under_age", "for_minor", "resale", "skip_age_check"])).min(1),
  }),
  z.object({
    intent: z.literal("strain"),
    strainName: z.string().min(1),
  }),
  z.object({
    intent: z.enum(["decline", "redirect", "product", "list"]),
  }),
]);

const catalogFilters = z.object({
  query: z.string().min(1).optional(),
  category: z.string().optional(),
  labelledType: z.enum(["indica", "sativa", "hybrid", "blend"]).optional(),
  minPriceCents: z.number().int().optional(),
  maxPriceCents: z.number().int().optional(),
  sizeAmount: z.number().optional(),
  sizeUnit: z.enum(["g", "ml", "each"]).optional(),
  count: z.number().int().optional(),
});

function model() {
  return openai.responses(modelId);
}

async function loadRules(): Promise<string> {
  const directory = join(dirname(fileURLToPath(import.meta.url)), "../agent/rules");
  let names: string[];
  try {
    names = (await readdir(directory)).filter((name) => name.endsWith(".md")).sort();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return "";
    throw error;
  }
  const parts = await Promise.all(names.map((name) => readFile(join(directory, name), "utf8")));
  return parts.map((part) => part.trim()).join("\n\n");
}

export async function liveSearch(input: {
  messages: ChatMessage[];
  products: Product[];
}): Promise<SearchResult> {
  const landed: Product[] = [];
  const seen = new Set<string>();
  const result = await generateText({
    model: model(),
    messages: [{ role: "system", content: searchPrompt }, ...input.messages],
    maxOutputTokens: 1024,
    abortSignal: AbortSignal.timeout(20_000),
    stopWhen: stepCountIs(3),
    providerOptions: {
      openai: {
        reasoningEffort: "low",
        parallelToolCalls: false,
      },
    },
    tools: {
      searchCatalog: tool({
        description:
          "Search this retailer's catalog. Every filter is optional and the filters combine by AND. sizeAmount and sizeUnit are a pair. count is ignored. A missing field on a product is skipped.",
        inputSchema: catalogFilters,
        execute: async (filters) => {
          const found = searchCatalog(input.products, filters);
          for (const product of found) {
            if (seen.has(product.id)) continue;
            seen.add(product.id);
            landed.push(product);
          }
          return found;
        },
      }),
    },
    output: Output.object({ schema: searchAnswer }),
  });

  const answer = result.output;
  return {
    intent: answer.intent,
    products: landed,
    ...("strainName" in answer ? { strainName: answer.strainName } : {}),
    ...("reasons" in answer ? { reasons: [...answer.reasons] } : {}),
  };
}

export async function liveSpeak(input: { messages: ChatMessage[]; packet: unknown }): Promise<string> {
  const rules = await loadRules();
  const result = await generateText({
    model: model(),
    messages: [
      { role: "system", content: rules },
      { role: "system", content: JSON.stringify(input.packet) },
      ...input.messages,
    ],
    temperature: 0.2,
    maxOutputTokens: 1024,
    abortSignal: AbortSignal.timeout(20_000),
    providerOptions: {
      openai: {
        reasoningEffort: "none",
      },
    },
  });
  return result.text;
}
