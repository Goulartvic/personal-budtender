import { serve } from "@hono/node-server";
import { createApp } from "../src/api/app.ts";

const seen: string[][] = [];
const app = createApp({
  runTurn: async (input) => {
    const texts = input.messages.map((message) => `${message.role}:${message.content}`);
    seen.push(texts);
    console.log("TURN", JSON.stringify(texts));
    const latest = input.messages.at(-1)?.content ?? "";
    if (latest === "fail please") {
      throw new Error("boom");
    }
    return {
      reply: "Cedar Co Blue Dream is $32 for 3.5 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" }],
      warnings: [],
    };
  },
});

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`preview listening on ${info.port}`);
});
