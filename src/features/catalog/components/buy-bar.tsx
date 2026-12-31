"use client";

import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type BuyBarProps = {
  /** The page's main button. The bar shows while less than half of it is on screen. */
  button: HTMLElement | null;
  children: ReactNode;
};

/** Keeps the price and the + button on screen below `lg`, above the bottom navigation. */
export function BuyBar({ button, children }: BuyBarProps) {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (!button) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsShown(entry.intersectionRatio < 0.5),
      // The header and the bottom navigation cover these edges.
      { rootMargin: "-60px 0px -64px", threshold: 0.5 },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, [button]);

  return (
    <div
      inert={!isShown}
      className={cn(
        "fixed inset-x-0 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-[16px] border-t border-divider bg-background/92 px-4 py-[8px] backdrop-blur-md transition-[translate,opacity] duration-150 ease-out motion-reduce:transition-none md:bottom-0 md:px-6 lg:hidden",
        !isShown && "translate-y-full opacity-0",
      )}
    >
      {children}
    </div>
  );
}
