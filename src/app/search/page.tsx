import Link from "next/link";
import { Suspense } from "react";
import { CategoryTile } from "@/components/common/category-tile";
import { LightPage } from "@/components/layout/light-page";
import {
  type NavCategory,
  toNavCategories,
} from "@/components/layout/nav-types";
import { ProductListing } from "@/features/catalog/components/listing/product-listing";
import { PageSearch } from "@/features/search/components/page-search";
import { SEARCH_PATH } from "@/features/search/suggestions";
import {
  countFilters,
  parseListState,
  parseSearchQuery,
} from "@/lib/catalog/search-params";
import { findCategoriesByName, getCategories } from "@/lib/data/categories";
import { getSearchListing } from "@/lib/data/products";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page("جستجو در محصولات ایکیا"),
  description:
    "جستجوی محصولات ایکیا در شیراز با نام فارسی یا انگلیسی، همراه با فیلتر قیمت، رنگ، جنس و اندازه.",
  path: SEARCH_PATH,
  noindex: true,
});

async function CategoryTiles() {
  return (
    <section className="flex flex-col gap-[16px]">
      <h2 className="text-[16px]/[24px] font-bold md:text-[18px]/[28px]">
        دسته‌بندی‌ها
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {toNavCategories(await getCategories()).map((category) => (
          <li key={category.id}>
            <CategoryTile {...category} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function MatchingCategories({ categories }: { categories: NavCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-[20px] gap-y-[4px]">
      {categories.map(({ id, name, href }) => (
        <li key={id}>
          <Link
            href={href}
            className="inline-block rounded-[2px] py-[8px] text-[14px]/[20px] underline underline-offset-[6px]"
          >
            همه محصولات {name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function SearchContent({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const params = await searchParams;
  const search = parseSearchQuery(params);
  const state = parseListState(params);

  if (!search) {
    return (
      <>
        <PageSearch query="" />
        <CategoryTiles />
      </>
    );
  }

  const [listing, categories] = await Promise.all([
    getSearchListing(search, state),
    findCategoriesByName(search),
  ]);
  const isNothingFound = listing.total === 0 && countFilters(state) === 0;

  return (
    <>
      <PageSearch query={search} />
      {isNothingFound ? (
        <>
          <div className="flex flex-col gap-[4px] py-[24px]">
            <p className="text-[16px]/[28px] font-bold break-words">
              برای «{search}» کالایی پیدا نشد.
            </p>
            <p className="text-[14px]/[24px] text-muted-foreground">
              املای آن را بررسی کنید، کلمه کوتاه‌تری بنویسید یا از دسته‌بندی‌ها
              شروع کنید.
            </p>
          </div>
          <CategoryTiles />
        </>
      ) : (
        <>
          <MatchingCategories categories={toNavCategories(categories)} />
          <ProductListing
            listing={listing}
            state={state}
            pathname={SEARCH_PATH}
            search={search}
          />
        </>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 pt-5 pb-12 md:gap-6 md:px-6 md:pt-8 md:pb-20">
        <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
          جستجو
        </h1>
        <Suspense
          fallback={
            <div className="h-[48px] w-full max-w-[720px] rounded-full border border-input" />
          }
        >
          <SearchContent searchParams={searchParams} />
        </Suspense>
      </div>
    </LightPage>
  );
}
