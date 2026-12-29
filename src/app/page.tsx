import type { Viewport } from "next";
import Image from "next/image";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import { ProductCard } from "@/components/common/product-card";
import { LIGHT_ROW, ROW } from "@/components/common/product-rows";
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

const PRODUCTS_PER_ROW = 8;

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

        <div className="mt-[clamp(2rem,5.5vw,6rem)] border-b border-divider">
          {categoryRows
            .filter(({ products }) => products.length > 0)
            .map((category) => (
              <div
                key={category.id}
                className="border-t border-divider pt-5 pb-8 cv-auto lg:pt-[45px] lg:pb-[56px]"
              >
                <HorizontalList
                  className={LIGHT_ROW.list}
                  title={category.name}
                  seeAllHref={category.href}
                  items={category.products}
                  getKey={(product) => product.id}
                  renderItem={(product) => (
                    <ProductCard
                      product={product}
                      sizes={LIGHT_ROW.imageSizes}
                    />
                  )}
                  itemWidth={LIGHT_ROW.item}
                />
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
