"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import type { NavCategory } from "./nav-types";

type CategoryMegaMenuProps = {
  categories: NavCategory[];
};

export function CategoryMegaMenu({ categories }: CategoryMegaMenuProps) {
  return (
    <NavigationMenu aria-label="دسته‌بندی محصولات">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className="gap-2 bg-transparent">
            <LayoutGrid aria-hidden className="size-4" />
            دسته‌بندی‌ها
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[min(56rem,calc(100vw-4rem))] grid-cols-4 gap-x-6 gap-y-5 p-5">
              {categories.map((category) => (
                <div key={category.id} className="flex flex-col gap-1.5">
                  <NavigationMenuLink asChild>
                    <Link href={category.href} className="font-bold">
                      {category.name}
                    </Link>
                  </NavigationMenuLink>
                  <ul className="flex flex-col">
                    {category.children.map((child) => (
                      <li key={child.id}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={child.href}
                            className="text-muted-foreground"
                          >
                            {child.name}
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="border-t px-5 py-3">
              <NavigationMenuLink asChild>
                <Link href="/categories" className="text-sm font-medium">
                  مشاهده همه دسته‌بندی‌ها
                </Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
