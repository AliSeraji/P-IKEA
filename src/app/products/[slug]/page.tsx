import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import { ProductCard } from "@/components/common/product-card";
import { LIGHT_ROW } from "@/components/common/product-rows";
import { LightPage } from "@/components/layout/light-page";
import { ProductDetails } from "@/features/catalog/components/product-details";
import { ProductHighlights } from "@/features/catalog/components/product-highlights";
import { ProductOverview } from "@/features/catalog/components/product-overview";
import { PurchaseFacts } from "@/features/catalog/components/purchase-facts";
import { categoryHref, decodeSlug } from "@/lib/catalog/category";
import { productHref } from "@/lib/catalog/product";
import { getCategories } from "@/lib/data/categories";
import {
  getProductSlugs,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/products";
import { productJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata, titles } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

const DESCRIPTION_MAX = 160;

const SPECS_ID = "specs";
const RELATED_SIZES =
  "(min-width: 1280px) 290px, (min-width: 1024px) 30vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 53vw";

export async function generateStaticParams() {
  const products = await getProductSlugs();
  return products.map(({ slug }) => ({ slug }));
}

async function findProduct(params: PageProps<"/products/[slug]">["params"]) {
  const slug = decodeSlug((await params).slug);
  return (slug && (await getProductBySlug(slug))) || notFound();
}

function shorten(text: string) {
  if (text.length <= DESCRIPTION_MAX) return text;
  const cut = text.slice(0, DESCRIPTION_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">) {
  const product = await findProduct(params);
  return buildMetadata({
    title: product.seo.title ?? titles.product(product.name.fa),
    description: product.seo.description ?? shorten(product.description.fa),
    path: productHref(product),
    images: product.images
      .slice(0, 1)
      .map(({ url, width, height, alt }) => ({ url, width, height, alt })),
  });
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const product = await findProduct(params);
  const [categories, related] = await Promise.all([
    getCategories(),
    getRelatedProducts(product.categoryId, product.id),
  ]);
  const category = categories.find(({ id }) => id === product.categoryId);
  const path = productHref(product);

  return (
    <LightPage>
      <JsonLd data={productJsonLd(product, path)} />

      <div className="mx-auto max-w-[1328px] px-4 pt-5 md:px-6 md:pt-8 lg:px-[48px]">
        <Breadcrumbs
          items={[
            { name: "خانه", path: "/" },
            { name: "دسته‌بندی‌ها", path: "/categories" },
            ...(category
              ? [{ name: category.name.fa, path: categoryHref(category) }]
              : []),
            { name: product.name.fa, path },
          ]}
        />
        <div className="mt-[16px] md:mt-[24px]">
          <ProductOverview
            product={{
              id: product.id,
              name: product.name,
              color: product.color,
              images: product.images,
              price: product.price,
              variants: product.variants,
              availability: product.availability,
              stock: product.stock,
              maxPerOrder: product.maxPerOrder,
              hasLight: product.hasLight,
            }}
            facts={<PurchaseFacts product={product} />}
            highlights={
              <ProductHighlights product={product} specsId={SPECS_ID} />
            }
          />
        </div>
        <div className="mt-[40px] border-t border-divider pt-[32px] md:mt-[64px] md:pt-[56px]">
          <ProductDetails product={product} id={SPECS_ID} />
        </div>
      </div>

      {/* Room at the end for the bar with the price below `lg`. */}
      <div className="mx-auto max-w-[1328px] pt-[48px] pb-[112px] md:pt-[72px] lg:px-[44px] lg:pb-[80px]">
        {related.length > 0 && (
          <HorizontalList
            className={cn(
              LIGHT_ROW.list,
              "cv-auto md:[--row-gap:25px] md:[--row-inset:24px] lg:mx-0 lg:[--row-gap:24px] lg:[--row-title-inset:0px] min-[125rem]:[--row-cards:4] min-[160rem]:[--row-cards:4]",
            )}
            title={
              <span className="text-[20px]/[32px] font-bold md:text-[24px]/[36px]">
                محصولات مشابه
              </span>
            }
            ariaLabel="محصولات مشابه"
            seeAllHref={category && categoryHref(category)}
            items={related}
            getKey={(item) => item.id}
            renderItem={(item) => (
              <ProductCard product={item} sizes={RELATED_SIZES} />
            )}
            itemWidth={LIGHT_ROW.item}
          />
        )}
      </div>
    </LightPage>
  );
}
