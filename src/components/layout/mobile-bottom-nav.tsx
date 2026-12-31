"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  House,
  LayoutGrid,
  Search,
  ShoppingBag,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { CART_LABEL, CART_PATH } from "@/features/cart/cart";
import { FAVORITES_PATH } from "@/features/favorites/favorites";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import {
  CountBadge,
  countLabel,
  useCartCount,
  useFavoritesCount,
} from "./count-badge";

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
    href: FAVORITES_PATH,
    label: "علاقه‌مندی",
    icon: Heart,
    match: (p) => p.startsWith(FAVORITES_PATH),
  },
  {
    href: CART_PATH,
    label: CART_LABEL,
    icon: ShoppingBag,
    match: (p) => p.startsWith(CART_PATH),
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
  // Room for five: with login on, the favourites are one step further, in the account.
  const leftOut = authEnabled ? FAVORITES_PATH : "/account";
  const items = NAV_ITEMS.filter(({ href }) => href !== leftOut);
  const counts: Partial<Record<string, number>> = {
    [CART_PATH]: useCartCount(),
    [FAVORITES_PATH]: useFavoritesCount(),
  };
  const isLoggedIn = useAppStore((state) => state.user !== null);

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-bottom-nav pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid h-(--bottom-nav-height) auto-cols-fr grid-flow-col">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = pathname !== null && match(pathname);
          const count = counts[href];
          const target = href === "/account" && !isLoggedIn ? "/auth" : href;
          return (
            <li key={href}>
              <Link
                href={target}
                aria-current={active ? "page" : undefined}
                aria-label={
                  count === undefined ? undefined : countLabel(label, count)
                }
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[11.2px] text-muted-foreground transition-colors",
                  active && "font-bold text-foreground",
                )}
              >
                <span className="relative">
                  <Icon aria-hidden className="size-[20px]" />
                  {count !== undefined && (
                    <CountBadge count={count} className="-end-2.5 -top-2" />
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
