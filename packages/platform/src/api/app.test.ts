import { describe, expect, it } from "vitest";
import { AgentUnavailableError } from "../agent/errors.js";
import type { TurnResult } from "../agent/runTurn.js";
import { createApp, type RunTurn } from "./app.js";

const turn: TurnResult = {
  reply: "It's $32.",
  clarifying: false,
  sources: [{ kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" }],
  warnings: [],
};

const productIds = [
  "blue-dream-35",
  "blue-dream-5pack",
  "pink-kush-35",
  "pink-kush-preroll",
  "moon-glue",
  "night-chocolate",
  "citrus-spark",
  "sparkling-berry",
  "pink-rhino-35",
  "kiln-hash",
  "melt-ice-hash",
  "slab-shatter",
  "cartridge-510",
  "usb-c-disposable",
  "solo-disposable",
  "cask-oil",
  "wick-lighter",
  "beaker-bong",
  "clip-lighter",
  "straight-bong",
  "battery-510",
  "pod-battery",
  "usb-c-cable",
  "oral-syringe",
];

function appWith(runTurn: RunTurn) {
  return createApp({ runTurn });
}

async function post(app: ReturnType<typeof createApp>, body: unknown, headers: Record<string, string> = {}) {
  return app.request("/v1/chat", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("POST /v1/chat", () => {
  it("returns the turn for a valid body", async () => {
    let seen: Parameters<RunTurn>[0] | undefined;
    const app = appWith(async (input) => {
      seen = input;
      return turn;
    });

    const response = await post(app, {
      retailerId: " demo ",
      messages: [
        { role: "assistant", content: "What are you after?" },
        { role: "user", content: "  Cedar Co Blue Dream 3.5 g  " },
      ],
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(turn);
    expect(seen?.retailerName).toBe("Demo Cannabis");
    expect(seen?.messages).toEqual([
      { role: "assistant", content: "What are you after?" },
      { role: "user", content: "Cedar Co Blue Dream 3.5 g" },
    ]);
    expect(seen?.products.map((product) => product.id)).toEqual(productIds);
    expect(seen?.products.find((product) => product.id === "pink-rhino-35")).not.toHaveProperty("lineage");
    expect(seen?.products.find((product) => product.id === "pink-rhino-35")).not.toHaveProperty("strainName");
    expect(seen?.products.find((product) => product.id === "pink-rhino-35")).not.toHaveProperty("potency");
    expect(seen?.products.find((product) => product.id === "pink-kush-35")?.potency?.cbd).toEqual({
      min: 0,
      unit: "percent",
    });
  });

  it("strips unknown request keys before the turn", async () => {
    let seen: Parameters<RunTurn>[0] | undefined;
    const app = appWith(async (input) => {
      seen = input;
      return turn;
    });

    const response = await post(app, {
      retailerId: "demo",
      sessionId: "nope",
      messages: [{ role: "user", content: "Hi", trace: true }],
    });

    expect(response.status).toBe(200);
    expect(seen).toEqual({
      retailerName: "Demo Cannabis",
      products: seen?.products,
      messages: [{ role: "user", content: "Hi" }],
    });
    expect(seen).not.toHaveProperty("sessionId");
    expect(seen?.messages[0]).not.toHaveProperty("trace");
  });

  it("returns invalid_request when validation fails", async () => {
    const app = appWith(async () => turn);
    const cases: { body: unknown; path: string; message: string }[] = [
      {
        body: { retailerId: "demo", messages: [{ role: "user", content: "   " }] },
        path: "messages.0.content",
        message: "Must not be empty.",
      },
      {
        body: { retailerId: "demo", messages: [{ role: "user", content: "x".repeat(2001) }] },
        path: "messages.0.content",
        message: "Must be at most 2000 characters.",
      },
      {
        body: { retailerId: "demo", messages: [{ role: "system", content: "Hi" }] },
        path: "messages.0.role",
        message: "Role must be user or assistant.",
      },
      {
        body: { retailerId: "demo", messages: [{ role: "assistant", content: "Hi" }] },
        path: "messages.0.role",
        message: "The last message must be the customer.",
      },
      {
        body: {
          retailerId: "demo",
          messages: [
            { role: "user", content: "Hi" },
            { role: "user", content: "Again" },
          ],
        },
        path: "messages.1.role",
        message: "Roles must alternate.",
      },
      {
        body: { retailerId: " ", messages: [{ role: "user", content: "Hi" }] },
        path: "retailerId",
        message: "Must not be empty.",
      },
      {
        body: { retailerId: "x".repeat(65), messages: [{ role: "user", content: "Hi" }] },
        path: "retailerId",
        message: "Must be at most 64 characters.",
      },
    ];

    for (const item of cases) {
      const response = await post(app, item.body);
      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body).not.toHaveProperty("reply");
      expect(body.error.code).toBe("invalid_request");
      expect(body.error.details).toContainEqual({ path: item.path, message: item.message });
    }

    const tooMany = Array.from({ length: 21 }, (_, index) => ({
      role: index % 2 === 0 ? "user" : "assistant",
      content: "Hi",
    }));
    const response = await post(app, { retailerId: "demo", messages: tooMany });
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error.details).toContainEqual({ path: "messages", message: "Send at most 20 messages." });
  });

  it("returns unknown_retailer when the id is not in the fixture", async () => {
    const app = appWith(async () => turn);
    const response = await post(app, {
      retailerId: "other",
      messages: [{ role: "user", content: "Hi" }],
    });
    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: "unknown_retailer", message: 'No retailer with id "other".' },
    });
    expect(body).not.toHaveProperty("reply");
    expect(body.error).not.toHaveProperty("details");
  });

  it("maps a typed model failure to agent_unavailable", async () => {
    const app = appWith(async () => {
      throw new AgentUnavailableError();
    });
    const response = await post(app, {
      retailerId: "demo",
      messages: [{ role: "user", content: "Hi" }],
    });
    expect(response.status).toBe(502);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: "agent_unavailable", message: "The model call failed." },
    });
    expect(body).not.toHaveProperty("reply");
  });

  it("maps any other throw to internal_error", async () => {
    const app = appWith(async () => {
      throw new Error("boom");
    });
    const response = await post(app, {
      retailerId: "demo",
      messages: [{ role: "user", content: "Hi" }],
    });
    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: "internal_error", message: "Unexpected failure." },
    });
    expect(body).not.toHaveProperty("reply");
  });

  it("allows the test chat origins", async () => {
    const app = appWith(async () => turn);
    for (const origin of ["http://localhost:4173", "http://127.0.0.1:4173"]) {
      const preflight = await app.request("/v1/chat", {
        method: "OPTIONS",
        headers: {
          origin,
          "access-control-request-method": "POST",
          "access-control-request-headers": "content-type",
        },
      });
      expect(preflight.headers.get("access-control-allow-origin")).toBe(origin);
      expect(preflight.headers.get("access-control-allow-methods")).toContain("POST");
      expect(preflight.headers.get("access-control-allow-headers")?.toLowerCase()).toContain("content-type");

      const response = await post(
        app,
        { retailerId: "demo", messages: [{ role: "user", content: "Hi" }] },
        { origin },
      );
      expect(response.status).toBe(200);
      expect(response.headers.get("access-control-allow-origin")).toBe(origin);
    }
  });
});
