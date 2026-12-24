import { CategoryTile } from "@/components/common/category-tile";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import { ProductCard } from "@/components/common/product-card";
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
// Two cards plus a peek of the third on phones, so it is clear that the row scrolls.
const CARD_WIDTH = "w-[42vw] sm:w-56 lg:w-72";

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

      <section className="mx-auto max-w-7xl px-4 pt-4 pb-6 md:px-6 md:pt-16 md:pb-8">
        <div className="max-w-2xl rounded-2xl bg-surface/80 p-5 backdrop-blur-sm md:p-8">
          <h1 className="text-xl leading-relaxed font-extrabold md:text-4xl md:leading-snug">
            خرید محصولات ایکیا در شیراز
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground md:mt-4 md:text-base md:leading-8">
            مبلمان، لوازم خانگی، آشپزخانه، روشنایی و دکوراسیون ایکیا را آنلاین
            از فروشگاه ما در شیراز بخرید؛ با قیمت به تومان و مشخصات کامل به زبان
            فارسی.
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-7 md:gap-10 md:px-6">
        <section aria-labelledby="home-categories" className="px-4 md:px-0">
          <h2
            id="home-categories"
            className="mb-3 text-lg font-bold md:text-xl"
          >
            دسته‌بندی‌ها
          </h2>
          <ul className="grid grid-cols-4 gap-2 md:gap-3 lg:grid-cols-8">
            {navCategories.map((category) => (
              <li key={category.id}>
                <CategoryTile {...category} />
              </li>
            ))}
          </ul>
        </section>

        <HorizontalList
          title="محصولات منتخب"
          items={featuredProducts}
          getKey={(product) => product.id}
          renderItem={(product) => <ProductCard product={product} />}
          itemWidth={CARD_WIDTH}
        />

        {categoryRows
          .filter(({ products }) => products.length > 0)
          .map((category) => (
            <HorizontalList
              key={category.id}
              className="cv-auto"
              title={category.name}
              seeAllHref={category.href}
              items={category.products}
              getKey={(product) => product.id}
              renderItem={(product) => <ProductCard product={product} />}
              itemWidth={CARD_WIDTH}
            />
          ))}
      </div>
    </>
  );
}
