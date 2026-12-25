import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { CategoryTile } from "@/components/common/category-tile";
import { LightPage } from "@/components/layout/light-page";
import { toNavCategories } from "@/components/layout/nav-types";
import { getCategories } from "@/lib/data/categories";
import { getCategoryProducts } from "@/lib/data/products";
import { formatNumber } from "@/lib/format";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page("دسته‌بندی محصولات ایکیا در شیراز"),
  description:
    "همه دسته‌بندی‌های محصولات ایکیا در شیراز: مبلمان، اتاق خواب، آشپزخانه، روشنایی، دکوراسیون، منسوجات و حمام با قیمت به تومان.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const categories = await getCategories();
  const counts = await Promise.all(
    categories.map(
      async ({ id }) =>
        (await getCategoryProducts(id, { page: 1, pageSize: 1 })).total,
    ),
  );

  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 pt-5 pb-12 md:gap-6 md:px-6 md:pt-8 md:pb-20">
        <Breadcrumbs
          items={[
            { name: "خانه", path: "/" },
            { name: "دسته‌بندی‌ها", path: "/categories" },
          ]}
        />
        <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
          دسته‌بندی محصولات
        </h1>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {toNavCategories(categories).map((category, index) => (
            <li key={category.id}>
              <CategoryTile
                {...category}
                caption={`${formatNumber(counts[index])} کالا`}
                className="py-6 md:py-8"
              />
            </li>
          ))}
        </ul>
      </div>
    </LightPage>
  );
}
