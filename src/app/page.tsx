import type { Viewport } from "next";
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

// Every row on the page uses this, so all cards have one size. A row runs across the whole screen
// and shows `--row-cards` whole cards plus 80% of the next one, cut off by the screen's edge, so
// people see that it scrolls. From `lg` up the first card lines up with the header's menu icon, and
// the gap is the Figma one (56px on its 1728px wide frame). The gap must be at least 1px more than
// the inset, otherwise a sliver of the previous card shows at the start edge after scrolling.
// 125rem and 160rem are 2000 and 2560px: Tailwind sorts px breakpoints before its own rem ones.
const ROW = {
  list: "[--row-cards:1] [--row-gap:17px] [--row-header-gap:1rem] sm:[--row-cards:2] md:[--row-cards:3] lg:[--row-gap:max(37px,3.24cqw)] lg:[--row-header-gap:1.8rem] lg:[--row-inset:36px] lg:[--row-title-inset:1.5rem] xl:[--row-cards:4] min-[125rem]:[--row-cards:5] min-[160rem]:[--row-cards:6]",
  item: "w-[calc((100cqw-var(--row-inset)-var(--row-cards)*var(--row-gap))/(var(--row-cards)+0.8))]",
  imageSizes:
    "(min-width: 2560px) 12vw, (min-width: 2000px) 15vw, (min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 53vw",
};

export const metadata = buildMetadata({
  title: titles.home(),
  description: SITE_CONFIG.description,
  path: "/",
});

export const viewport: Viewport = {
  themeColor: "#101114",
  colorScheme: "dark",
};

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
            <ProductCard product={product} sizes={ROW.imageSizes} />
          )}
          itemWidth={ROW.item}
          className={ROW.list}
        />
      </section>

      <div className="theme-light bg-background pt-[clamp(2.5rem,4.86vw,5.25rem)] pb-16 text-foreground md:pb-24">
        <HeaderLightArea />
        <div className="relative mx-auto aspect-1216/152 w-[88vw] max-w-[1216px] md:w-[70.4vw]">
          <Image
            src="/brand/logo-watermark.svg"
            alt=""
            fill
            className="object-contain"
          />
          <h1 className="absolute inset-0 grid place-items-center text-[clamp(36px,5.55vw,96px)] leading-none font-extralight whitespace-nowrap">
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
                  <ProductCard product={product} sizes={ROW.imageSizes} />
                )}
                itemWidth={ROW.item}
              />
            ))}
        </div>
      </div>
    </>
  );
}
