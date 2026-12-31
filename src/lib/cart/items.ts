import { orderLimit, productHref } from "@/lib/catalog/product";
import { toPersianDigits } from "@/lib/format";
import type { CartLine } from "@/types/cart";
import type { ImageAsset, Price, Product } from "@/types/catalog";

/** What a cart line can point to: a product without variants, or one variant of a product. */
type CartOption = {
  variantId: string | null;
  /** Colour and size. */
  label: string | null;
  image: ImageAsset | null;
  price: Price;
  /** The most that one order can have; 0 when sold out. */
  limit: number;
};

/** What the cart needs to know of a product. */
export type CartProduct = Pick<Product, "id" | "slug" | "name"> & {
  options: CartOption[];
};

/** `over_limit`: more in the cart than one can order, because the stock went down since. */
export type CartItemStatus = "available" | "over_limit" | "sold_out";

export type CartItem = {
  key: string;
  line: CartLine;
  href: string;
  name: string;
  label: string | null;
  /** Name and label, where the item stands alone. */
  fullName: string;
  image: ImageAsset | null;
  unitPrice: number;
  limit: number;
  status: CartItemStatus;
  /** 0 when sold out: it can't be ordered, so it doesn't count. */
  total: number;
};

export function toCartProduct({
  id,
  slug,
  name,
  color,
  images,
  price,
  variants,
  availability,
  stock,
  maxPerOrder,
}: Product): CartProduct {
  const options: CartOption[] = variants.map((variant) => ({
    variantId: variant.id,
    label:
      [
        variant.color?.fa ?? color?.fa,
        variant.size && toPersianDigits(variant.size),
      ]
        .filter(Boolean)
        .join("، ") || null,
    image: variant.images[0] ?? images[0] ?? null,
    price: variant.price,
    limit: orderLimit({ stock: variant.stock, maxPerOrder }),
  }));
  if (options.length === 0) {
    options.push({
      variantId: null,
      label: color?.fa ?? null,
      image: images[0] ?? null,
      price,
      limit:
        availability === "out_of_stock"
          ? 0
          : orderLimit({ stock, maxPerOrder }),
    });
  }
  return { id, slug, name, options };
}

function itemStatus(quantity: number, limit: number): CartItemStatus {
  if (limit <= 0) return "sold_out";
  return quantity > limit ? "over_limit" : "available";
}

/** Joins the stored lines with their products. `goneLines` point to something the shop no longer has. */
export function resolveCart(
  lines: CartLine[],
  products: CartProduct[],
  goneProductIds: string[],
): { items: CartItem[]; goneLines: CartLine[] } {
  const byId = new Map(products.map((product) => [product.id, product]));
  const items: CartItem[] = [];
  const goneLines: CartLine[] = [];

  for (const line of lines) {
    const product = byId.get(line.productId);
    const option = product?.options.find(
      ({ variantId }) => variantId === line.variantId,
    );
    if (product && option) {
      const { label } = option;
      const name = product.name.fa;
      const status = itemStatus(line.quantity, option.limit);
      items.push({
        key: `${line.productId}/${line.variantId ?? ""}`,
        line,
        href: productHref(product),
        name,
        label,
        fullName: label ? `${name}، ${label}` : name,
        image: option.image,
        unitPrice: option.price.amount,
        limit: option.limit,
        status,
        total: status === "sold_out" ? 0 : option.price.amount * line.quantity,
      });
    } else if (product || goneProductIds.includes(line.productId)) {
      goneLines.push(line);
    }
  }
  return { items, goneLines };
}

/** The number of pieces that can be ordered, and what they cost together. */
export function summarizeCart(items: CartItem[]): {
  count: number;
  subtotal: number;
} {
  const orderable = items.filter(({ status }) => status !== "sold_out");
  return {
    count: orderable.reduce((sum, { line }) => sum + line.quantity, 0),
    subtotal: orderable.reduce((sum, { total }) => sum + total, 0),
  };
}
