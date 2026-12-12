import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/config";
import { AccountButton } from "./account-button";
import { CartButton } from "./cart-button";
import { CategoryDrawer } from "./category-drawer";
import { CategoryMegaMenu } from "./category-mega-menu";
import { HeaderScrollState } from "./header-scroll-state";
import type { NavCategory } from "./nav-types";
import { SearchForm } from "./search-form";
import { SiteLogo } from "./site-logo";

type SiteHeaderProps = {
  categories: NavCategory[];
};

export function SiteHeader({ categories }: SiteHeaderProps) {
  return (
    <header className="group/header sticky top-0 z-40 border-b border-transparent bg-header backdrop-blur-md transition-shadow data-scrolled:border-border data-scrolled:shadow-lg data-scrolled:shadow-black/20 md:top-[calc(var(--header-utility-height)*-1)]">
      <HeaderScrollState />

      <div className="hidden h-(--header-utility-height) border-b text-xs text-muted-foreground md:block">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
          <p>{SITE_CONFIG.tagline}</p>
          <Link href="/account/orders" className="hover:text-foreground">
            پیگیری سفارش
          </Link>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 md:gap-6 md:px-6">
        <CategoryDrawer categories={categories} />
        <SiteLogo />
        <SearchForm className="hidden max-w-xl flex-1 md:block" />
        <div className="ms-auto flex items-center gap-1 md:gap-2">
          <Button asChild variant="ghost" size="icon-lg" className="md:hidden">
            <Link href="/search" aria-label="جستجو">
              <Search aria-hidden className="size-5" />
            </Link>
          </Button>
          <div className="hidden md:block">
            <AccountButton />
          </div>
          <div className="hidden md:block">
            <CartButton />
          </div>
        </div>
      </div>

      <nav aria-label="دسته‌بندی‌های اصلی" className="hidden h-11 md:block">
        <div className="mx-auto flex h-full max-w-7xl items-center gap-2 px-6">
          <CategoryMegaMenu categories={categories} />
          <ul className="flex min-w-0 items-center gap-1 overflow-hidden text-sm">
            {categories.slice(0, 7).map((category) => (
              <li key={category.id} className="shrink-0">
                <Link
                  href={category.href}
                  className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
