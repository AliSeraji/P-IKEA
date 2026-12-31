import { useEffect, useState } from "react";
import type { CardProduct } from "@/lib/catalog/product";
import { PRODUCTS_ENDPOINT, type ProductsResponse } from "./favorites";

/** `null`: this product is no longer in the shop. */
type KnownProducts = ReadonlyMap<string, CardProduct | null>;

/** Loads products by id, and each of them only once, so taking one out of the list loads nothing. */
export function useProducts(ids: string[]) {
  const [known, setKnown] = useState<KnownProducts>(new Map());
  const [failedIds, setFailedIds] = useState("");
  const missingIds = ids.filter((id) => !known.has(id)).join(",");
  const hasFailed = missingIds !== "" && missingIds === failedIds;

  useEffect(() => {
    if (!missingIds || hasFailed) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `${PRODUCTS_ENDPOINT}?${new URLSearchParams({ ids: missingIds })}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(String(response.status));
        const { products }: ProductsResponse = await response.json();
        const found = new Map(products.map((product) => [product.id, product]));
        setKnown(
          (current) =>
            new Map([
              ...current,
              ...missingIds
                .split(",")
                .map((id) => [id, found.get(id) ?? null] as const),
            ]),
        );
      } catch {
        if (!controller.signal.aborted) setFailedIds(missingIds);
      }
    }
    void load();
    return () => controller.abort();
  }, [missingIds, hasFailed]);

  return {
    products: ids.flatMap((id) => known.get(id) ?? []),
    goneIds: ids.filter((id) => known.get(id) === null),
    isLoading: missingIds !== "" && !hasFailed,
    hasFailed,
    retry: () => setFailedIds(""),
  };
}
