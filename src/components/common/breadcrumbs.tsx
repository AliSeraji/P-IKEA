import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { breadcrumbJsonLd, type BreadcrumbItem } from "@/lib/seo/json-ld";
import { JsonLd } from "./json-ld";

/** The last item is the current page. Also emits the matching BreadcrumbList JSON-LD. */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="مسیر صفحه">
      <JsonLd data={breadcrumbJsonLd(items)} />
      <ol className="flex flex-wrap items-center gap-1 text-[14px]/[20px] text-muted-foreground">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1">
              {isCurrent ? (
                <span aria-current="page" className="text-foreground">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link
                    href={item.path}
                    className="rounded-[6px] py-1 hover:text-foreground"
                  >
                    {item.name}
                  </Link>
                  <ChevronRight
                    aria-hidden
                    className="size-[14px] rtl:-scale-x-100"
                  />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
