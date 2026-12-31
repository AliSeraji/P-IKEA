"use client";

import { ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { cn } from "@/lib/utils";

type DisclosureProps = {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
};

const MOTION =
  "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

/** A drawer that slides open and closed under its title. The content is always in the HTML. */
export function Disclosure({
  title,
  defaultOpen = false,
  children,
}: DisclosureProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className="border-b border-divider">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen(!isOpen)}
          className="group/drawer flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 rounded-[2px] text-start text-[16px]/[24px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {title}
          <ChevronDown
            aria-hidden
            strokeWidth={1.5}
            className={cn(
              "size-[20px] shrink-0 text-muted-foreground transition-[rotate,color] group-hover/drawer:text-foreground",
              MOTION,
              isOpen && "rotate-180",
            )}
          />
        </button>
      </h3>
      {/* Only a grid row can go from 0 to "as tall as the content" in every browser. */}
      <div
        id={contentId}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity]",
          MOTION,
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-[20px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
