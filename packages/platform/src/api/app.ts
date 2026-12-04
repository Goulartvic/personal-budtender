import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";
import { AgentUnavailableError } from "../agent/errors.js";
import type { TurnResult } from "../agent/runTurn.js";
import { loadFixture } from "../catalog/loadFixture.js";
import type { ChatMessage, Product } from "../catalog/product.js";

const chatOrigins = ["http://localhost:4173", "http://127.0.0.1:4173"];

const messageSchema = z.object({
  role: z.enum(["user", "assistant"], { error: "Role must be user or assistant." }),
  content: z
    .string()
    .trim()
    .min(1, { error: "Must not be empty." })
    .max(2000, { error: "Must be at most 2000 characters." }),
});

const chatRequestSchema = z.object({
  retailerId: z
    .string()
    .trim()
    .min(1, { error: "Must not be empty." })
    .max(64, { error: "Must be at most 64 characters." }),
  messages: z
    .array(messageSchema)
    .min(1, { error: "Send at least one message." })
    .max(20, { error: "Send at most 20 messages." })
    .superRefine((messages, ctx) => {
      const last = messages.at(-1);
      if (last && last.role !== "user") {
        ctx.addIssue({
          code: "custom",
          path: [messages.length - 1, "role"],
          message: "The last message must be the customer.",
        });
      }
      for (let index = 1; index < messages.length; index += 1) {
        if (messages[index].role === messages[index - 1].role) {
          ctx.addIssue({
            code: "custom",
            path: [index, "role"],
            message: "Roles must alternate.",
          });
        }
      }
    }),
});

export type RunTurn = (input: {
  retailerName: string;
  products: Product[];
  messages: ChatMessage[];
}) => Promise<TurnResult>;

function invalid(details: { path: string; message: string }[]) {
  return {
    error: {
      code: "invalid_request" as const,
      message: "Validation failed",
      details,
    },
  };
}

function failure(code: "unknown_retailer" | "agent_unavailable" | "internal_error", message: string) {
  return { error: { code, message } };
}

export function createApp(deps: { runTurn: RunTurn }) {
  const retailers = loadFixture().retailers;
  const app = new Hono();

  app.use(
    "*",
    cors({
      origin: chatOrigins,
      allowMethods: ["POST", "OPTIONS"],
      allowHeaders: ["Content-Type"],
    }),
  );

  app.post("/v1/chat", async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json(invalid([{ path: "", message: "Expected a JSON object." }]), 400);
    }

    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        invalid(
          parsed.error.issues.map((issue) => ({
            path: issue.path.map(String).join("."),
            message: issue.message,
          })),
        ),
        400,
      );
    }

    const retailer = retailers.find((item) => item.id === parsed.data.retailerId);
    if (!retailer) {
      return c.json(failure("unknown_retailer", `No retailer with id "${parsed.data.retailerId}".`), 404);
    }

    try {
      const result = await deps.runTurn({
        retailerName: retailer.name,
        products: retailer.products,
        messages: parsed.data.messages,
      });
      return c.json(result);
    } catch (error) {
      if (error instanceof AgentUnavailableError) {
        return c.json(failure("agent_unavailable", "The model call failed."), 502);
      }
      return c.json(failure("internal_error", "Unexpected failure."), 500);
    }
  });

  return app;
}
