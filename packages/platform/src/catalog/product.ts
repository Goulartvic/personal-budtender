export type SizeUnit = "g" | "ml" | "each";

export type LabelledType = "indica" | "sativa" | "hybrid" | "blend";

export type PotencyMeasure = {
  min: number;
  max?: number;
  unit: "percent" | "mg_per_g" | "mg_per_unit" | "mg_per_package";
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: { amount: number; unit: SizeUnit; count?: number };
  priceCents: number;
  strainName?: string;
  labelledType?: LabelledType;
  lineage?: string;
  potency?: { thc?: PotencyMeasure; cbd?: PotencyMeasure };
  terpenes?: { name: string; percent?: number }[];
  format?: string;
  accessoryKind?: string;
  connection?: string;
  rechargeable?: boolean;
  includesDosingDevice?: boolean;
  concentrateCompatible?: boolean;
  dabable?: boolean;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};
