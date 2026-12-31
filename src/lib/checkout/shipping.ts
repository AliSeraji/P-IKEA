import { normalizeSearchText } from "@/lib/catalog/search";
import { formatToman } from "@/lib/format";
import type {
  AddressDetails,
  ShippingMethod,
  ShippingMethodDetails,
  ShippingPriceType,
} from "@/types/order";

/** "شهر شیراز", "شيراز" and "شیراز " are one city; so are "شهرکرد" and "شهر کرد". */
function isSameCity(a: string, b: string): boolean {
  const [first, second] = [a, b].map((name) =>
    normalizeSearchText(name).replaceAll(" ", ""),
  );
  return (
    first === second || first === `شهر${second}` || second === `شهر${first}`
  );
}

function covers(
  { area, provinces, cities }: ShippingMethodDetails,
  { province, city }: Pick<AddressDetails, "province" | "city">,
): boolean {
  switch (area) {
    case "country":
      return true;
    case "provinces":
      return provinces.includes(province);
    case "cities":
      return cities.some((name) => isSameCity(name, city));
  }
}

/** What the shop charges for it with this order. */
export function shippingPrice(
  { priceType, price, freeFrom }: ShippingMethodDetails,
  subtotal: number,
): number {
  if (priceType === "on_delivery") return 0;
  return freeFrom !== null && subtotal >= freeFrom ? 0 : price;
}

export function isOffered(
  method: ShippingMethodDetails,
  address: Pick<AddressDetails, "province" | "city">,
): boolean {
  return method.isActive && covers(method, address);
}

/** The methods for an address, cheapest first; those with an unknown price come last. */
export function offeredMethods(
  methods: ShippingMethod[],
  address: Pick<AddressDetails, "province" | "city">,
  subtotal: number,
): ShippingMethod[] {
  const rank = (method: ShippingMethod) =>
    method.priceType === "on_delivery"
      ? Infinity
      : shippingPrice(method, subtotal);
  return methods
    .filter((method) => isOffered(method, address))
    .map((method) => ({ method, rank: rank(method) }))
    .sort((a, b) => (a.rank === b.rank ? 0 : a.rank - b.rank))
    .map(({ method }) => method);
}

export function formatShippingPrice(
  priceType: ShippingPriceType,
  price: number,
): string {
  if (priceType === "on_delivery") return "پس‌کرایه";
  return price === 0 ? "رایگان" : formatToman(price);
}
