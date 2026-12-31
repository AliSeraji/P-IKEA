"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/components/common/category-icon";
import type { NavCategory } from "@/components/layout/nav-types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSearchBox } from "../use-search-box";
import { SearchField } from "./search-field";
import { SuggestionList } from "./suggestion-list";

type SearchPanelProps = {
  categories: NavCategory[];
};

function PanelContent({
  categories,
  onDone,
}: SearchPanelProps & { onDone: () => void }) {
  const box = useSearchBox();

  return (
    <div className="mx-auto flex max-h-[inherit] w-full max-w-[720px] flex-col gap-[12px] px-[16px] pt-[12px] pb-[16px] md:pt-[24px] md:pb-[32px]">
      <div className="flex items-center gap-[4px]">
        <SearchField box={box} onSearch={onDone} className="flex-1" />
        <SheetClose asChild>
          <Button
            variant="ghost"
            aria-label="بستن جستجو"
            className="-me-[8px] size-[44px]"
          >
            <X aria-hidden className="size-[20px]" />
          </Button>
        </SheetClose>
      </div>
      <div className="relative min-h-0 overflow-y-auto overscroll-contain">
        {box.options.length > 0 ? (
          <SuggestionList
            id={box.listId}
            options={box.options}
            activeKey={box.activeKey}
            onNavigate={onDone}
          />
        ) : box.isWithoutResults ? (
          <p className="px-[8px] py-[24px] text-center text-muted-foreground">
            کالایی با این نام پیدا نشد. کلمه کوتاه‌تری بنویسید.
          </p>
        ) : (
          <nav aria-label="دسته‌بندی‌ها">
            <ul className="grid grid-cols-2 gap-x-[8px] md:grid-cols-4">
              {categories.map(({ id, name, href }) => (
                <li key={id}>
                  <Link
                    href={href}
                    onNavigate={onDone}
                    className="flex min-h-[48px] items-center gap-[12px] rounded-[8px] px-[8px] transition-colors hover:bg-muted/50"
                  >
                    <CategoryIcon
                      categoryId={id}
                      className="size-[20px] shrink-0 text-muted-foreground"
                    />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}

/** The header's search button and the panel that comes down from it, dark or light like the header. */
export function SearchPanel({ categories }: SearchPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="جستجو"
          className="size-[44px]"
        >
          <Search aria-hidden className="size-[20px]" />
        </Button>
      </SheetTrigger>
      <SheetContent
        data-header-tone
        side="top"
        showCloseButton={false}
        className="max-h-dvh"
      >
        <SheetTitle className="sr-only">جستجو</SheetTitle>
        <SheetDescription className="sr-only">
          نام کالا را بنویسید تا پیشنهادها نمایش داده شوند.
        </SheetDescription>
        <PanelContent categories={categories} onDone={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
