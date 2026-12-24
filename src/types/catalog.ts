export type LocalizedText = {
  fa: string;
  en: string;
};

export type ImageAsset = {
  url: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl?: string;
};

/** Amounts are integer Toman. */
export type Price = {
  amount: number;
  compareAtAmount: number | null;
};

export type Availability = "in_stock" | "low_stock" | "out_of_stock";

export type Dimension = {
  label: LocalizedText;
  value: string;
};

export type SeoFields = {
  title: string | null;
  description: string | null;
};

export type Variant = {
  id: string;
  sku: string;
  name: LocalizedText;
  color: LocalizedText | null;
  size: string | null;
  price: Price;
  stock: number;
  images: ImageAsset[];
};

export type ProductSource = {
  url: string;
  articleNumber: string;
  importedAt: string;
};

export type Product = {
  id: string;
  slug: string;
  name: LocalizedText;
  productType: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  /** Lamps and other items that light up: their card gets an on/off switch. */
  hasLight: boolean;
  images: ImageAsset[];
  price: Price;
  variants: Variant[];
  dimensions: Dimension[];
  materials: LocalizedText[];
  availability: Availability;
  stock: number;
  maxPerOrder: number | null;
  source: ProductSource | null;
  seo: SeoFields;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  slug: string;
  name: LocalizedText;
  intro: string | null;
  image: ImageAsset | null;
  order: number;
  seo: SeoFields;
};
