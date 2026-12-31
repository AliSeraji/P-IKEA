import type { ProductFacets } from "@/lib/catalog/facets";
import type { ListState } from "@/lib/catalog/search-params";

export type FilterControlsProps = {
  facets: ProductFacets;
  state: ListState;
  onChange: (changes: Partial<ListState>) => void;
};
