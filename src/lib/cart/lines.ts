import type { CartLine } from "@/types/cart";

export function isSameLine(
  a: Omit<CartLine, "quantity">,
  b: Omit<CartLine, "quantity">,
) {
  return a.productId === b.productId && a.variantId === b.variantId;
}

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find((item) => isSameLine(item, line));
  if (!existing) return [...lines, line];
  return lines.map((item) =>
    item === existing
      ? { ...item, quantity: item.quantity + line.quantity }
      : item,
  );
}

export function setLineQuantity(
  lines: CartLine[],
  target: Omit<CartLine, "quantity">,
  quantity: number,
): CartLine[] {
  if (quantity <= 0) return lines.filter((item) => !isSameLine(item, target));
  return lines.map((item) =>
    isSameLine(item, target) ? { ...item, quantity } : item,
  );
}

export function getLineQuantity(
  lines: CartLine[],
  target: Omit<CartLine, "quantity">,
): number {
  return lines.find((item) => isSameLine(item, target))?.quantity ?? 0;
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}
