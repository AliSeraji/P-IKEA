import { SITE_CONFIG, STORE_INFO } from "@/lib/config";
import type { Availability, Product } from "@/types/catalog";
import { absoluteUrl } from "./metadata";

export type JsonLdValue =
  string | number | boolean | null | JsonLdObject | JsonLdValue[];
export type JsonLdObject = { [key: string]: JsonLdValue | undefined };

const CONTEXT = "https://schema.org";

/** schema.org needs ISO 4217; Toman is not a currency code, so offers are emitted in Rial. */
const TOMAN_TO_RIAL = 10;

const AVAILABILITY: Record<Availability, string> = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  out_of_stock: "https://schema.org/OutOfStock",
};

const organizationId = () => absoluteUrl("/#organization");
const storeId = () => absoluteUrl("/#store");

export function organizationJsonLd(): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": organizationId(),
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.nameLatin,
    url: absoluteUrl("/"),
  };
}

export function websiteJsonLd(): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE_CONFIG.name,
    url: absoluteUrl("/"),
    inLanguage: "fa-IR",
    publisher: { "@id": organizationId() },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function localBusinessJsonLd(): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": ["FurnitureStore", "HomeGoodsStore"],
    "@id": storeId(),
    name: SITE_CONFIG.name,
    url: absoluteUrl("/"),
    parentOrganization: { "@id": organizationId() },
    address: {
      "@type": "PostalAddress",
      addressLocality: STORE_INFO.city,
      addressRegion: STORE_INFO.region,
      addressCountry: STORE_INFO.countryCode,
      streetAddress: STORE_INFO.streetAddress ?? undefined,
      postalCode: STORE_INFO.postalCode ?? undefined,
    },
    telephone: STORE_INFO.phone ?? undefined,
    email: STORE_INFO.email ?? undefined,
    openingHours: STORE_INFO.openingHours ?? undefined,
    geo: STORE_INFO.geo
      ? {
          "@type": "GeoCoordinates",
          latitude: STORE_INFO.geo.latitude,
          longitude: STORE_INFO.geo.longitude,
        }
      : undefined,
    areaServed: { "@type": "City", name: STORE_INFO.city },
    currenciesAccepted: "IRR",
  };
}

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function breadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(product: Product, path: string): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "Product",
    "@id": `${absoluteUrl(path)}#product`,
    name: product.name.fa,
    alternateName: product.name.en,
    description: product.seo.description ?? product.description.fa,
    sku: product.source?.articleNumber ?? product.id,
    color: product.color?.fa,
    image: product.images.map((image) => absoluteUrl(image.url)),
    brand: { "@type": "Brand", name: "IKEA" },
    material: product.materials.length
      ? product.materials.map(({ material }) => material.fa).join("، ")
      : undefined,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(path),
      price: product.price.amount * TOMAN_TO_RIAL,
      priceCurrency: "IRR",
      availability: AVAILABILITY[product.availability],
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": storeId() },
    },
  };
}

export function serializeJsonLd(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
