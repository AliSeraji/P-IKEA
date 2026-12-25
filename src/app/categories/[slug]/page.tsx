import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { ProductGrid } from "@/components/common/product-grid";
import { LightPage } from "@/components/layout/light-page";
import { categoryHref, decodeSlug } from "@/lib/catalog/category";
import { getCategories, getCategoryBySlug } from "@/lib/data/categories";
import { getCategoryProducts } from "@/lib/data/products";
import { formatNumber } from "@/lib/format";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const PAGE_SIZE = 24;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(({ slug }) => ({ slug }));
}

async function findCategory(params: PageProps<"/categories/[slug]">["params"]) {
  const slug = decodeSlug((await params).slug);
  return (slug && (await getCategoryBySlug(slug))) || notFound();
}

export async function generateMetadata({
  params,
}: PageProps<"/categories/[slug]">) {
  const category = await findCategory(params);
  const name = category.name.fa;
  return buildMetadata({
    title: category.seo.title ?? titles.category(name),
    description:
      category.seo.description ??
      `خرید آنلاین ${name} ایکیا در شیراز با قیمت به تومان، مشخصات کامل فارسی و ارسال در شیراز.`,
    path: categoryHref(category),
  });
}

export default async function CategoryPage({
  params,
}: PageProps<"/categories/[slug]">) {
  const category = await findCategory(params);
  const name = category.name.fa;
  const { items, total } = await getCategoryProducts(category.id, {
    page: 1,
    pageSize: PAGE_SIZE,
  });

  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 pt-5 pb-12 md:gap-6 md:px-6 md:pt-8 md:pb-20">
        <Breadcrumbs
          items={[
            { name: "خانه", path: "/" },
            { name: "دسته‌بندی‌ها", path: "/categories" },
            { name, path: categoryHref(category) },
          ]}
        />
        <header className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
              خرید {name} ایکیا در شیراز
            </h1>
            <p className="shrink-0 text-[14px]/[20px] text-muted-foreground">
              {formatNumber(total)} کالا
            </p>
          </div>
          {category.intro && (
            <p className="max-w-[768px] leading-[28px] text-muted-foreground">
              {category.intro}
            </p>
          )}
        </header>
        {items.length > 0 ? (
          <ProductGrid products={items} />
        ) : (
          <p className="rounded-[14px] bg-card px-4 py-12 text-center text-muted-foreground">
            هنوز محصولی در این دسته قرار نگرفته است.
          </p>
        )}
      </div>
    </LightPage>
  );
}
