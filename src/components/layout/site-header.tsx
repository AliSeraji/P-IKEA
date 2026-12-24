import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "./account-button";
import { CartButton } from "./cart-button";
import { CategoryDrawer } from "./category-drawer";
import { HeaderScrollState } from "./header-scroll-state";
import type { NavCategory } from "./nav-types";
import { SiteLogo } from "./site-logo";

type SiteHeaderProps = {
  categories: NavCategory[];
  authEnabled: boolean;
};

export function SiteHeader({ categories, authEnabled }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-header backdrop-blur-md transition-colors duration-200 data-scrolled:bg-header-scrolled">
      <HeaderScrollState />
      <div className="grid h-15 grid-cols-[1fr_auto_1fr] items-center px-2 md:px-6">
        <div className="justify-self-start">
          <CategoryDrawer categories={categories} />
        </div>
        <SiteLogo />
        <div className="flex items-center gap-1 justify-self-end">
          <Button asChild variant="ghost" size="icon-lg" className="size-11">
            <Link href="/search" aria-label="جستجو">
              <Search aria-hidden className="size-5" />
            </Link>
          </Button>
          {authEnabled && (
            <div className="hidden md:block">
              <AccountButton />
            </div>
          )}
          <div className="hidden md:block">
            <CartButton />
          </div>
        </div>
      </div>
    </header>
  );
}
