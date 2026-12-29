import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { HorizontalList } from "@/components/common/horizontal-list";
import { JsonLd } from "@/components/common/json-ld";
import { ProductCard } from "@/components/common/product-card";
import { LIGHT_ROW } from "@/components/common/product-rows";
import { LightPage } from "@/components/layout/light-page";
import { ProductDetails } from "@/features/catalog/components/product-details";
import { ProductOverview } from "@/features/catalog/components/product-overview";
import { categoryHref, decodeSlug } from "@/lib/catalog/category";
import { productHref } from "@/lib/catalog/product";
import { productSubtitle } from "@/lib/catalog/specs";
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

// Side margins of 160px on the 1728px wide Figma frame.
const SIDE = "px-4 md:px-6 lg:px-[9.26%]";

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
  const subtitle = productSubtitle(product);
  const path = productHref(product);

  return (
    <LightPage>
      <JsonLd data={productJsonLd(product, path)} />

      <div className={cn("pb-8 lg:pb-[60px]", SIDE)}>
        <div className="py-3 lg:py-[14px]">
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
        </div>
        <ProductOverview
          product={{
            id: product.id,
            name: product.name,
            images: product.images,
            price: product.price,
            variants: product.variants,
            availability: product.availability,
            stock: product.stock,
            hasLight: product.hasLight,
          }}
        >
          <h1 className="text-[20px]/[32px] font-bold">{product.name.fa}</h1>
          {subtitle && (
            <p className="text-[20px]/[32px] font-extralight">{subtitle}</p>
          )}
        </ProductOverview>
      </div>

      <div className={cn("border-t border-divider py-8 lg:py-[56px]", SIDE)}>
        <ProductDetails product={product} />
      </div>

      {related.length > 0 && (
        <div className="border-t border-divider pt-5 pb-12 cv-auto lg:pt-[45px] lg:pb-[80px]">
          <HorizontalList
            className={cn(
              LIGHT_ROW.list,
              "lg:mx-[calc(9.26%-4px)] lg:[--row-title-inset:0px]",
            )}
            title="محصولات مشابه"
            seeAllHref={category && categoryHref(category)}
            items={related}
            getKey={(item) => item.id}
            renderItem={(item) => (
              <ProductCard product={item} sizes={LIGHT_ROW.imageSizes} />
            )}
            itemWidth={LIGHT_ROW.item}
          />
        </div>
      )}
    </LightPage>
  );
}
