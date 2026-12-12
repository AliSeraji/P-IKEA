"use client";

import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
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
          className="md:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[85vw] max-w-sm gap-0 overflow-y-auto"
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
                <details className="group rounded-lg open:bg-muted/40">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 font-medium [&::-webkit-details-marker]:hidden">
                    {category.name}
                    <ChevronDown
                      aria-hidden
                      className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <ul className="flex flex-col pb-2">
                    <li>
                      <Link
                        href={category.href}
                        onNavigate={close}
                        className="flex min-h-11 items-center px-5 text-sm font-medium"
                      >
                        همه محصولات {category.name}
                      </Link>
                    </li>
                    {category.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={child.href}
                          onNavigate={close}
                          className="flex min-h-11 items-center px-5 text-sm text-muted-foreground hover:text-foreground"
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
