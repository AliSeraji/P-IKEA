import type { CartLine, CartLineKey } from "@/types/cart";

export function isSameLine(a: CartLineKey, b: CartLineKey) {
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

export function removeLines(
  lines: CartLine[],
  removed: CartLineKey[],
): CartLine[] {
  return lines.filter(
    (item) => !removed.some((line) => isSameLine(item, line)),
  );
}

/** Does nothing when the line is in the cart again: the newer choice counts. */
export function restoreLine(
  lines: CartLine[],
  line: CartLine,
  index: number,
): CartLine[] {
  if (lines.some((item) => isSameLine(item, line))) return lines;
  return [...lines.slice(0, index), line, ...lines.slice(index)];
}

/** What is left of `lines` without `taken`. */
export function subtractLines(
  lines: CartLine[],
  taken: CartLine[],
): CartLine[] {
  return lines
    .map((line) => ({
      ...line,
      quantity: line.quantity - getLineQuantity(taken, line),
    }))
    .filter(({ quantity }) => quantity > 0);
}

/** What to send to turn `from` into `to`: the new quantities, 0 for a removed line. */
export function changedLines(from: CartLine[], to: CartLine[]): CartLine[] {
  return [
    ...to.filter((line) => getLineQuantity(from, line) !== line.quantity),
    ...from
      .filter((line) => !to.some((item) => isSameLine(item, line)))
      .map((line) => ({ ...line, quantity: 0 })),
  ];
}

export function setLineQuantity(
  lines: CartLine[],
  target: CartLineKey,
  quantity: number,
): CartLine[] {
  if (quantity <= 0) return removeLines(lines, [target]);
  return lines.map((item) =>
    isSameLine(item, target) ? { ...item, quantity } : item,
  );
}

export function getLineQuantity(
  lines: CartLine[],
  target: CartLineKey,
): number {
  return lines.find((item) => isSameLine(item, target))?.quantity ?? 0;
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}
