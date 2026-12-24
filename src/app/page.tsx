import Image from "next/image";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import { ProductCard } from "@/components/common/product-card";
import { HeaderLightArea } from "@/components/layout/header-light-area";
import { toNavCategories } from "@/components/layout/nav-types";
import { SITE_CONFIG } from "@/lib/config";
import { getCategories } from "@/lib/data/categories";
import { getCategoryProducts, getFeaturedProducts } from "@/lib/data/products";
import {
  localBusinessJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo/json-ld";
import { buildMetadata, titles } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

const PRODUCTS_PER_ROW = 8;

// Every row on the page uses this, so all cards have one size and a row always shows whole
// cards. Sizes and spacing follow the 1728 px wide Figma frame (`cqw` = share of the row's
// width) and stop growing there; phones and tablets aren't in the design. Below `lg` the gap must
// equal the row's inset, otherwise a sliver of the next card shows at the edge.
const ROW = {
  list: "[--row-cols:2] [--row-gap:1rem] [--row-header-gap:1rem] sm:[--row-cols:3] md:[--row-cols:4] lg:mx-auto lg:w-[calc(100%-6rem)] lg:max-w-[83.5rem] lg:[--row-gap:4.19cqw] lg:[--row-header-gap:1.8rem] lg:[--row-inset:0px] lg:[--row-title-inset:1.5rem] xl:w-[77.3%]",
  item: "w-[calc((100cqw-2*var(--row-inset)-(var(--row-cols)-1)*var(--row-gap))/var(--row-cols))]",
  imageSizes:
    "(min-width: 1728px) 292px, (min-width: 1280px) 17vw, (min-width: 1024px) 20vw, (min-width: 768px) 23vw, (min-width: 640px) 31vw, 45vw",
};

export const metadata = buildMetadata({
  title: titles.home(),
  description: SITE_CONFIG.description,
  path: "/",
});

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
  ]);
  const navCategories = toNavCategories(categories);
  const categoryRows = await Promise.all(
    navCategories.map(async (category) => ({
      ...category,
      products: (
        await getCategoryProducts(category.id, {
          page: 1,
          pageSize: PRODUCTS_PER_ROW,
        })
      ).items,
    })),
  );

  return (
    <>
      <JsonLd
        data={[organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd()]}
      />

      <section className="pt-[clamp(3rem,12.6vw,13.6rem)] pb-8">
        <HorizontalList
          title={
            <>
              <span className="font-black">محبوب</span>‌ترین‌ها
            </>
          }
          ariaLabel="محبوب‌ترین‌ها"
          items={featuredProducts}
          getKey={(product) => product.id}
          renderItem={(product) => (
            <ProductCard
              product={product}
              size="small"
              sizes={ROW.imageSizes}
            />
          )}
          itemWidth={ROW.item}
          className={ROW.list}
        />
      </section>

      <div className="theme-light bg-background pt-[clamp(2.5rem,4.86vw,5.25rem)] pb-16 text-foreground md:pb-24">
        <HeaderLightArea />
        <div className="relative mx-auto aspect-[1216/152] w-[88vw] max-w-[76rem] md:w-[70.4vw]">
          <Image
            src="/brand/logo-watermark.svg"
            alt=""
            fill
            className="object-contain"
          />
          <h1 className="absolute inset-0 grid place-items-center text-[clamp(2.25rem,5.55vw,6rem)] leading-none font-extralight whitespace-nowrap">
            {SITE_CONFIG.name}
            <span className="sr-only"> — {SITE_CONFIG.tagline}</span>
          </h1>
        </div>

        <div className="mt-[clamp(3rem,8.4vw,9rem)] flex flex-col gap-12 lg:gap-20">
          {categoryRows
            .filter(({ products }) => products.length > 0)
            .map((category) => (
              <HorizontalList
                key={category.id}
                className={cn("cv-auto", ROW.list)}
                title={category.name}
                seeAllHref={category.href}
                items={category.products}
                getKey={(product) => product.id}
                renderItem={(product) => (
                  <ProductCard
                    product={product}
                    tone="light"
                    sizes={ROW.imageSizes}
                  />
                )}
                itemWidth={ROW.item}
              />
            ))}
        </div>
      </div>
    </>
  );
}
