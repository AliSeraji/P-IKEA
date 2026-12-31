"use client";

import { useRef } from "react";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { useSearchBox } from "../use-search-box";
import { SearchField } from "./search-field";
import { SuggestionList } from "./suggestion-list";

/** The field of the search page, with the suggestions in a menu under it. */
export function PageSearch({ query }: { query: string }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const box = useSearchBox(query);
  useCloseOnHide(box.setIsOpen);

  return (
    <Popover
      open={box.isOpen && box.options.length > 0}
      onOpenChange={(isOpen) => !isOpen && box.close()}
    >
      <PopoverAnchor ref={anchorRef} className="w-full max-w-[720px]">
        <SearchField box={box} onSearch={box.close} autoFocus={!query} />
      </PopoverAnchor>
      <PopoverContent
        data-header-tone
        role="presentation"
        align="start"
        sideOffset={8}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (anchorRef.current?.contains(event.target as Node)) {
            event.preventDefault();
          }
        }}
        className="relative max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) gap-0 overflow-y-auto overscroll-contain p-[8px]"
      >
        <SuggestionList
          id={box.listId}
          options={box.options}
          activeKey={box.activeKey}
          onNavigate={box.close}
        />
      </PopoverContent>
    </Popover>
  );
}
