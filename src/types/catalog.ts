export type LocalizedText = {
  fa: string;
  en: string;
};

export const PHOTO_BACKGROUNDS = ["white", "studio", "scene"] as const;

/** `white`: product on pure white. `studio`: on a plain, light backdrop. `scene`: any other photo. */
export type PhotoBackground = (typeof PHOTO_BACKGROUNDS)[number];

export type ImageAsset = {
  url: string;
  alt: string;
  width: number;
  height: number;
  background: PhotoBackground;
  blurDataUrl?: string;
};

/** Amounts are integer Toman. */
export type Price = {
  amount: number;
  compareAtAmount: number | null;
};

export type Availability = "in_stock" | "low_stock" | "out_of_stock";

export const MEASUREMENT_UNITS = [
  "mm",
  "cm",
  "m",
  "m²",
  "l",
  "ml",
  "kg",
  "g/m²",
  "W",
  "pcs",
] as const;

export type MeasurementUnit = (typeof MEASUREMENT_UNITS)[number];

export type Dimension = {
  label: LocalizedText;
  value: number;
  unit: MeasurementUnit;
};

export type ProductMaterial = {
  /** The part made of this material; null when it is the whole product. */
  part: LocalizedText | null;
  material: LocalizedText;
};

/** One box of the delivery. */
export type ProductPackage = {
  quantity: number;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  diameterCm: number | null;
  weightKg: number | null;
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
  /** Price at the source, before conversion to Toman and markup. */
  price: { amount: number; currency: string };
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
  color: LocalizedText | null;
  images: ImageAsset[];
  price: Price;
  variants: Variant[];
  dimensions: Dimension[];
  materials: ProductMaterial[];
  care: LocalizedText[];
  /** Things to know before buying: what is included, limits, what is sold separately. */
  notes: LocalizedText[];
  packages: ProductPackage[];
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
