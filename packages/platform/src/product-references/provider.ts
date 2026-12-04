export type ListedProduct = {
  name: string;
  url: string;
};

export type PagePotency = {
  thc?: { min: number; max?: number };
  cbd?: { min: number; max?: number };
};

export type PageResult<T> = { status: "hit"; value: T } | { status: "miss" } | { status: "bad_input" };

export type ProductReferenceProvider = {
  loadBrandPage(brand: string): Promise<PageResult<ListedProduct[]>>;
  loadProductPage(product: { brand: string; productName: string; url: string }): Promise<PageResult<PagePotency>>;
};

export type ProductReferenceSource = {
  kind: "product_reference";
  provider: "hibuddy";
  brand: string;
  productName: string;
  url: string;
  attribution: { text: "Data from hibuddy"; url: "https://hibuddy.ca/" };
};
