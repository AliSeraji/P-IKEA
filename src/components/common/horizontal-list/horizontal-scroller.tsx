"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useState,
} from "react";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import { useDragScroll } from "./use-drag-scroll";

export type ScrollerItem = {
  key: string;
  node: ReactNode;
};

type HorizontalScrollerProps = {
  items: ScrollerItem[];
  ariaLabel: string;
  itemClassName: string;
  virtualize: boolean;
  estimatedItemWidth: number;
  title: ReactNode;
  action: ReactNode;
  emptyContent: ReactNode;
};

const GAP_PX = 12;
const FOCUSABLE =
  "a[href], button:not([disabled]), input, select, textarea, [tabindex]";

export function HorizontalScroller({
  items,
  ariaLabel,
  itemClassName,
  virtualize,
  estimatedItemWidth,
  title,
  action,
  emptyContent,
}: HorizontalScrollerProps) {
  const isRtl = useDirection() === "rtl";
  // State, not a ref: the virtualizer must re-render once the element exists, because a
  // child's layout effect runs before the parent's ref is attached.
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  useDragScroll(viewport, !virtualize);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const forwardKey = isRtl ? "ArrowLeft" : "ArrowRight";
      const backwardKey = isRtl ? "ArrowRight" : "ArrowLeft";
      if (![forwardKey, backwardKey, "Home", "End"].includes(event.key)) return;

      const listItems = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
          "[data-scroller-item]",
        ),
      );
      const current = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-scroller-item]",
      );
      const index = current ? listItems.indexOf(current) : -1;
      const targetIndex =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? listItems.length - 1
            : index + (event.key === forwardKey ? 1 : -1);
      const target = listItems[targetIndex];
      if (!target) return;

      event.preventDefault();
      (target.querySelector<HTMLElement>(FOCUSABLE) ?? target).focus();
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-(--row-header-gap)">
      {(title || action) && (
        <div className="flex items-center gap-4 px-[calc(var(--row-inset)+var(--row-title-inset))]">
          {title}
          {action && <div className="ms-auto shrink-0">{action}</div>}
        </div>
      )}
      {emptyContent ? (
        <div className="px-(--row-inset)">{emptyContent}</div>
      ) : (
        <div
          ref={setViewport}
          className={cn(
            // `relative` contains absolutely positioned descendants (e.g. sr-only text); without it
            // they escape the row's clipping and make the whole page wider than the screen.
            "relative scrollbar-none scroll-px-(--row-inset) overflow-x-auto overflow-y-hidden overscroll-x-contain motion-safe:scroll-smooth",
            "data-dragging:cursor-grabbing data-dragging:snap-none data-dragging:scroll-auto data-dragging:select-none",
            // Snapping re-snaps whenever virtualized items unmount, which makes the row jump.
            virtualize ? "[overflow-anchor:none]" : "snap-x snap-mandatory",
          )}
        >
          {virtualize ? (
            <VirtualTrack
              items={items}
              ariaLabel={ariaLabel}
              itemClassName={itemClassName}
              estimatedItemWidth={estimatedItemWidth}
              isRtl={isRtl}
              scrollElement={viewport}
              onKeyDown={onKeyDown}
            />
          ) : (
            <ul
              aria-label={ariaLabel}
              onKeyDown={onKeyDown}
              className="flex w-max gap-(--row-gap) px-(--row-inset) pb-1"
            >
              {items.map((item) => (
                <li
                  key={item.key}
                  data-scroller-item
                  className={cn("shrink-0 snap-start", itemClassName)}
                >
                  {item.node}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

type VirtualTrackProps = {
  items: ScrollerItem[];
  ariaLabel: string;
  itemClassName: string;
  estimatedItemWidth: number;
  isRtl: boolean;
  scrollElement: HTMLDivElement | null;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

function VirtualTrack({
  items,
  ariaLabel,
  itemClassName,
  estimatedItemWidth,
  isRtl,
  scrollElement,
  onKeyDown,
}: VirtualTrackProps) {
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual is not compiler-memoizable; this component is not memoized.
  const virtualizer = useVirtualizer({
    count: items.length,
    horizontal: true,
    isRtl,
    gap: GAP_PX,
    overscan: 4,
    getScrollElement: () => scrollElement,
    estimateSize: () => estimatedItemWidth,
    getItemKey: (index) => items[index].key,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Items stay in normal flow after a leading spacer, so the row keeps its natural height
  // and RTL placement comes from the layout itself.
  return (
    <ul
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className="mx-(--row-inset) flex gap-3 pb-1"
      style={{
        width: virtualizer.getTotalSize(),
        paddingInlineStart: virtualItems[0]?.start ?? 0,
      }}
    >
      {virtualItems.map((virtualItem) => (
        <li
          key={virtualItem.key}
          ref={virtualizer.measureElement}
          data-index={virtualItem.index}
          data-scroller-item
          aria-posinset={virtualItem.index + 1}
          aria-setsize={items.length}
          className={cn("shrink-0", itemClassName)}
        >
          {items[virtualItem.index].node}
        </li>
      ))}
    </ul>
  );
}
