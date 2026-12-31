import { useEffect, useState } from "react";
import {
  MAX_PRODUCT_IDS,
  type ProductsResponse,
} from "@/lib/catalog/products-api";

/** `product: null`: it is no longer in the shop. */
type Entry<T> = { product: T | null; isFresh: boolean };
type KnownProducts<T> = ReadonlyMap<string, Entry<T>>;

function markStale<T>(known: KnownProducts<T>): KnownProducts<T> {
  if (known.size === 0) return known;
  return new Map(
    [...known].map(([id, { product }]) => [id, { product, isFresh: false }]),
  );
}

/**
 * Loads products by id. Each is loaded once, so taking one out of the list loads nothing. When the
 * list comes back on screen they are loaded again (prices and stock change), and the ones already
 * known stay visible meanwhile.
 */
export function useProducts<T extends { id: string }>(
  endpoint: string,
  ids: string[],
  isActive = true,
) {
  const [known, setKnown] = useState<KnownProducts<T>>(new Map());
  const [failedIds, setFailedIds] = useState("");
  const wantedIds = ids
    .filter((id) => !known.get(id)?.isFresh)
    .slice(0, MAX_PRODUCT_IDS)
    .join(",");
  const isIncomplete = ids.some((id) => !known.has(id));
  const hasStopped = wantedIds !== "" && wantedIds === failedIds;

  useEffect(() => {
    if (!isActive) return;
    return () => {
      setKnown(markStale);
      setFailedIds("");
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive || !wantedIds || hasStopped) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `${endpoint}?${new URLSearchParams({ ids: wantedIds })}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(String(response.status));
        const { products }: ProductsResponse<T> = await response.json();
        const found = new Map(products.map((product) => [product.id, product]));
        setKnown(
          (current) =>
            new Map([
              ...current,
              ...wantedIds
                .split(",")
                .map(
                  (id) =>
                    [
                      id,
                      { product: found.get(id) ?? null, isFresh: true },
                    ] as const,
                ),
            ]),
        );
      } catch {
        if (!controller.signal.aborted) setFailedIds(wantedIds);
      }
    }
    void load();
    return () => controller.abort();
  }, [endpoint, isActive, wantedIds, hasStopped]);

  return {
    products: ids.flatMap((id) => known.get(id)?.product ?? []),
    goneIds: ids.filter((id) => known.get(id)?.product === null),
    isLoading: isIncomplete && !hasStopped,
    hasFailed: isIncomplete && hasStopped,
    retry: () => setFailedIds(""),
  };
}
