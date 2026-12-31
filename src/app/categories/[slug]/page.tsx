import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { LightPage } from "@/components/layout/light-page";
import { CategoryListing } from "@/features/catalog/components/listing/category-listing";
import { categoryHref, decodeSlug } from "@/lib/catalog/category";
import { DEFAULT_LIST_STATE } from "@/lib/catalog/search-params";
import { getCategories, getCategoryBySlug } from "@/lib/data/categories";
import { getCategoryListing } from "@/lib/data/products";
import { buildMetadata, titles } from "@/lib/seo/metadata";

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
  searchParams,
}: PageProps<"/categories/[slug]">) {
  const category = await findCategory(params);
  const name = category.name.fa;
  const { total } = await getCategoryListing(category.id, DEFAULT_LIST_STATE);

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
          <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
            خرید {name} ایکیا در شیراز
          </h1>
          {category.intro && (
            <p className="max-w-[768px] text-[14px]/[26px] text-muted-foreground md:text-[16px]/[28px]">
              {category.intro}
            </p>
          )}
        </header>
        {total > 0 ? (
          <CategoryListing category={category} searchParams={searchParams} />
        ) : (
          <p className="rounded-[14px] bg-card px-4 py-12 text-center text-muted-foreground">
            هنوز محصولی در این دسته قرار نگرفته است.
          </p>
        )}
      </div>
    </LightPage>
  );
}
