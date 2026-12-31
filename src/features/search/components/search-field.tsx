"use client";

import Form from "next/form";
import { Search, X } from "lucide-react";
import { useRef } from "react";
import { MAX_SEARCH_LENGTH } from "@/lib/catalog/search";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SEARCH_PATH } from "../suggestions";
import type { SearchBoxState } from "../use-search-box";

type SearchFieldProps = {
  box: SearchBoxState;
  onSearch: () => void;
  autoFocus?: boolean;
  className?: string;
};

export function SearchField({
  box: { text, type, inputProps, options, isOpen, isWithoutResults },
  onSearch,
  autoFocus,
  className,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Form
      action={SEARCH_PATH}
      role="search"
      onSubmit={(event) => {
        if (text.trim()) onSearch();
        else event.preventDefault();
      }}
      className={cn("relative", className)}
    >
      <Search
        aria-hidden
        strokeWidth={1.5}
        className="pointer-events-none absolute inset-s-[16px] top-[14px] size-[20px] text-muted-foreground"
      />
      <input
        ref={inputRef}
        {...inputProps}
        type="search"
        name="q"
        value={text}
        onChange={(event) => type(event.target.value)}
        autoFocus={autoFocus}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        maxLength={MAX_SEARCH_LENGTH}
        aria-label="جستجو در محصولات"
        placeholder="نام کالا، مثلاً کتابخانه یا BILLY"
        className="h-[48px] w-full rounded-full border border-input bg-transparent ps-[48px] pe-[48px] text-[16px]/[24px] transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="پاک کردن متن"
          onClick={() => {
            type("");
            inputRef.current?.focus();
          }}
          className="absolute inset-e-[2px] top-[2px] grid size-[44px] place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden strokeWidth={1.5} className="size-[20px]" />
        </button>
      )}
      <p role="status" className="sr-only">
        {isOpen && options.length > 0
          ? `${formatNumber(options.length)} پیشنهاد. با کلیدهای بالا و پایین انتخاب کنید.`
          : isWithoutResults && "کالایی پیدا نشد."}
      </p>
    </Form>
  );
}
