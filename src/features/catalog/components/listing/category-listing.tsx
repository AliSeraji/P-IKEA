import { Suspense } from "react";
import { categoryHref } from "@/lib/catalog/category";
import {
  DEFAULT_LIST_STATE,
  listHref,
  parseListState,
  type SearchParams,
} from "@/lib/catalog/search-params";
import { getCategoryListing } from "@/lib/data/products";
import type { Category } from "@/types/catalog";
import { ListingToolbar } from "./listing-toolbar";
import { ListingFrame, ListingResults } from "./product-listing";

type CategoryListingProps = {
  category: Category;
  searchParams: Promise<SearchParams>;
};

async function readState(searchParams: Promise<SearchParams>) {
  return { ...parseListState(await searchParams), categories: [] };
}

async function Toolbar({
  category,
  searchParams,
}: Pick<CategoryListingProps, "category"> & Partial<CategoryListingProps>) {
  const state = searchParams
    ? await readState(searchParams)
    : DEFAULT_LIST_STATE;
  const { facets, total } = await getCategoryListing(category.id, state);
  return (
    <ListingToolbar
      pathname={categoryHref(category)}
      state={state}
      facets={facets}
      total={total}
    />
  );
}

/** What a filter, an order or a page number in the URL asks for; nothing for the plain address. */
async function ChosenResults({ category, searchParams }: CategoryListingProps) {
  const pathname = categoryHref(category);
  const state = await readState(searchParams);
  if (listHref(pathname, state) === pathname) return null;
  return (
    <div data-chosen-results>
      <ListingResults
        listing={await getCategoryListing(category.id, state)}
        state={state}
        pathname={pathname}
      />
    </div>
  );
}

/**
 * The plain list is part of the prerendered page: seen at once, also by search engines, and sent
 * only once. The chosen results take its place.
 */
export async function CategoryListing(props: CategoryListingProps) {
  const { category } = props;
  return (
    <ListingFrame
      toolbar={
        <Suspense fallback={<Toolbar category={category} />}>
          <Toolbar {...props} />
        </Suspense>
      }
    >
      <div className="group-has-[[data-chosen-results]]/listing:hidden">
        <ListingResults
          listing={await getCategoryListing(category.id, DEFAULT_LIST_STATE)}
          state={DEFAULT_LIST_STATE}
          pathname={categoryHref(category)}
        />
      </div>
      <Suspense fallback={null}>
        <ChosenResults {...props} />
      </Suspense>
    </ListingFrame>
  );
}
