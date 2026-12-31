import Link from "next/link";
import type { ReactNode } from "react";
import { Pagination } from "@/components/common/pagination";
import { ProductGrid } from "@/components/common/product-grid";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_LIST_STATE,
  listHref,
  type ListState,
} from "@/lib/catalog/search-params";
import type { ProductListing as Listing } from "@/lib/data/products";
import { ListingToolbar } from "./listing-toolbar";

type ProductListingProps = {
  listing: Listing;
  state: ListState;
  pathname: string;
  search?: string;
};

/** The products fade while the toolbar waits for new ones. */
export function ListingFrame({
  toolbar,
  children,
}: {
  toolbar: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="group/listing flex flex-col gap-[20px] md:gap-[24px]">
      {toolbar}
      <div className="transition-opacity duration-150 group-has-[[data-pending]]/listing:opacity-50 motion-reduce:transition-none">
        {children}
      </div>
    </div>
  );
}

/** The products with their page numbers. */
export function ListingResults({
  listing: { items, total, page, pageSize },
  state,
  pathname,
  search,
}: ProductListingProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-[16px] py-[64px] text-center">
        <p className="text-[16px]/[28px]">
          هیچ کالایی با این فیلترها پیدا نشد.
        </p>
        <Button asChild className="h-[44px] px-[20px]">
          <Link href={listHref(pathname, DEFAULT_LIST_STATE, search)}>
            پاک کردن فیلترها
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[40px]">
      <ProductGrid products={items} />
      <Pagination
        page={page}
        pageCount={Math.ceil(total / pageSize)}
        hrefFor={(value) =>
          listHref(pathname, { ...state, page: value }, search)
        }
      />
    </div>
  );
}

/** Filters, order, products and page numbers. */
export function ProductListing(props: ProductListingProps) {
  const { listing, ...rest } = props;
  return (
    <ListingFrame
      toolbar={
        <ListingToolbar
          {...rest}
          facets={listing.facets}
          total={listing.total}
        />
      }
    >
      <ListingResults {...props} />
    </ListingFrame>
  );
}
