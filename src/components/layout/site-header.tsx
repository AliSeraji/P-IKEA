import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountButton } from "./account-button";
import { CartButton } from "./cart-button";
import { CategoryDrawer } from "./category-drawer";
import type { NavCategory } from "./nav-types";
import { SiteLogo } from "./site-logo";

type SiteHeaderProps = {
  categories: NavCategory[];
  authEnabled: boolean;
};

export function SiteHeader({ categories, authEnabled }: SiteHeaderProps) {
  return (
    <header
      data-site-header
      className="group/header sticky top-0 z-40 bg-header text-foreground backdrop-blur-md transition-[background-color] duration-200"
    >
      <div className="grid h-[60px] grid-cols-[1fr_auto_1fr] items-center px-2 filter-(--header-halo) md:px-6">
        <div className="justify-self-start">
          <CategoryDrawer categories={categories} />
        </div>
        <SiteLogo />
        <div className="flex items-center gap-1 justify-self-end">
          <Button
            asChild
            variant="ghost"
            size="icon-lg"
            className="size-[44px]"
          >
            <Link href="/search" aria-label="جستجو">
              <Search aria-hidden className="size-[20px]" />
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
