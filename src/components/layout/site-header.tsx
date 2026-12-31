import { SearchPanel } from "@/features/search/components/search-panel";
import { AccountButton } from "./account-button";
import { CartButton } from "./cart-button";
import { CategoryDrawer } from "./category-drawer";
import { FavoritesLink } from "./favorites-link";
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
          <SearchPanel categories={categories} />
          {authEnabled && (
            <div className="hidden md:block">
              <AccountButton />
            </div>
          )}
          <div className="hidden md:block">
            <FavoritesLink />
          </div>
          <div className="hidden md:block">
            <CartButton />
          </div>
        </div>
      </div>
    </header>
  );
}
