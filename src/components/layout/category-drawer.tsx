"use client";

import Link from "next/link";
import { ChevronRight, Menu } from "lucide-react";
import { CategoryIcon } from "@/components/common/category-icon";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAppStore } from "@/store";
import type { NavCategory } from "./nav-types";

type CategoryDrawerProps = {
  categories: NavCategory[];
};

export function CategoryDrawer({ categories }: CategoryDrawerProps) {
  const open = useAppStore((state) => state.isCategoryDrawerOpen);
  const setOpen = useAppStore((state) => state.setCategoryDrawerOpen);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="منوی دسته‌بندی‌ها"
          className="size-[44px]"
        >
          <Menu aria-hidden className="size-[20px]" />
        </Button>
      </SheetTrigger>
      <SheetContent
        data-header-tone
        side="right"
        className="w-[85vw] max-w-[384px] gap-0 overflow-y-auto overscroll-contain"
      >
        <SheetHeader className="border-b">
          <SheetTitle>دسته‌بندی‌ها</SheetTitle>
          <SheetDescription className="sr-only">
            فهرست دسته‌بندی محصولات
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="دسته‌بندی محصولات" className="p-2">
          <ul className="flex flex-col">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={category.href}
                  onNavigate={close}
                  className="flex min-h-[48px] items-center gap-3 rounded-[10px] px-3 font-medium transition-colors hover:bg-muted/40"
                >
                  <CategoryIcon
                    categoryId={category.id}
                    className="size-[20px] shrink-0 text-muted-foreground"
                  />
                  <span className="flex-1">{category.name}</span>
                  <ChevronRight
                    aria-hidden
                    className="size-[16px] text-muted-foreground rtl:-scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
