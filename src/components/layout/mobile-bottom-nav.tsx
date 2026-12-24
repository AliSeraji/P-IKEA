"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  LayoutGrid,
  Search,
  ShoppingBag,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { CartCountBadge, cartLabel, useCartCount } from "./cart-count-badge";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "خانه", icon: House, match: (p) => p === "/" },
  {
    href: "/categories",
    label: "دسته‌بندی",
    icon: LayoutGrid,
    match: (p) => p.startsWith("/categories") || p.startsWith("/products"),
  },
  {
    href: "/search",
    label: "جستجو",
    icon: Search,
    match: (p) => p.startsWith("/search"),
  },
  {
    href: "/cart",
    label: "سبد خرید",
    icon: ShoppingBag,
    match: (p) => p.startsWith("/cart"),
  },
  {
    href: "/account",
    label: "حساب من",
    icon: UserRound,
    match: (p) => p.startsWith("/account") || p.startsWith("/auth"),
  },
];

type MobileBottomNavProps = {
  authEnabled: boolean;
};

export function MobileBottomNav({ authEnabled }: MobileBottomNavProps) {
  return (
    <MobileBottomNavView pathname={usePathname()} authEnabled={authEnabled} />
  );
}

export function MobileBottomNavView({
  pathname,
  authEnabled,
}: MobileBottomNavProps & { pathname: string | null }) {
  const items = authEnabled
    ? NAV_ITEMS
    : NAV_ITEMS.filter(({ href }) => href !== "/account");
  const cartCount = useCartCount();
  const isLoggedIn = useAppStore((state) => state.user !== null);

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-header-scrolled pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid h-(--bottom-nav-height) auto-cols-fr grid-flow-col">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = pathname !== null && match(pathname);
          const isCart = href === "/cart";
          const target = href === "/account" && !isLoggedIn ? "/auth" : href;
          return (
            <li key={href}>
              <Link
                href={target}
                aria-current={active ? "page" : undefined}
                aria-label={isCart ? cartLabel(cartCount) : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[0.7rem] text-muted-foreground transition-colors",
                  active && "font-bold text-foreground",
                )}
              >
                <span className="relative">
                  <Icon aria-hidden className="size-5" />
                  {isCart && (
                    <CartCountBadge
                      count={cartCount}
                      className="-end-2.5 -top-2"
                    />
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
