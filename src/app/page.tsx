import { CategoryTile } from "@/components/common/category-tile";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/common/product-card";
import { toNavCategories } from "@/components/layout/nav-types";
import { SITE_CONFIG } from "@/lib/config";
import { getCategoryTree } from "@/lib/data/categories";
import { getFeaturedProducts } from "@/lib/data/products";
import { formatNumber } from "@/lib/format";
import {
  localBusinessJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo/json-ld";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.home(),
  description: SITE_CONFIG.description,
  path: "/",
});

export default async function HomePage() {
  const [categoryTree, featuredProducts] = await Promise.all([
    getCategoryTree(),
    getFeaturedProducts(),
  ]);
  const categories = toNavCategories(categoryTree);

  return (
    <>
      <JsonLd
        data={[organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd()]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 md:px-6 md:pt-16">
        <div className="max-w-2xl rounded-2xl bg-surface/80 p-6 backdrop-blur-sm md:p-8">
          <h1 className="text-2xl leading-relaxed font-extrabold md:text-4xl md:leading-snug">
            خرید محصولات ایکیا در شیراز
          </h1>
          <p className="mt-4 leading-8 text-muted-foreground">
            مبلمان، لوازم خانگی، آشپزخانه، روشنایی و دکوراسیون ایکیا را آنلاین
            از فروشگاه ما در شیراز بخرید؛ با قیمت به تومان و مشخصات کامل به زبان
            فارسی.
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:px-6">
        <HorizontalList
          title="دسته‌بندی‌ها"
          seeAllHref="/categories"
          items={categories}
          getKey={(category) => category.id}
          renderItem={(category) => (
            <CategoryTile
              name={category.name}
              href={category.href}
              caption={`${formatNumber(category.children.length)} زیردسته`}
            />
          )}
          itemWidth="w-40 md:w-52"
        />

        <HorizontalList
          title="محصولات منتخب"
          items={featuredProducts}
          getKey={(product) => product.id}
          renderItem={(product) => <ProductCard product={product} />}
          renderSkeleton={() => <ProductCardSkeleton />}
          itemWidth="w-64 md:w-80"
          estimatedItemWidth={320}
        />

        {categories
          .filter((category) => category.children.length > 0)
          .map((category) => (
            <HorizontalList
              key={category.id}
              className="cv-auto"
              title={`خرید ${category.name}`}
              seeAllHref={category.href}
              items={category.children}
              getKey={(child) => child.id}
              renderItem={(child) => (
                <CategoryTile name={child.name} href={child.href} />
              )}
              itemWidth="w-40 md:w-52"
            />
          ))}
      </div>
    </>
  );
}
