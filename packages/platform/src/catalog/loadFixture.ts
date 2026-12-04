import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Product } from "./product.js";

export type Retailer = {
  id: string;
  name: string;
  products: Product[];
};

export function loadFixture(): { retailers: Retailer[] } {
  const path = join(dirname(fileURLToPath(import.meta.url)), "demo-catalog.json");
  return JSON.parse(readFileSync(path, "utf8")) as { retailers: Retailer[] };
}
