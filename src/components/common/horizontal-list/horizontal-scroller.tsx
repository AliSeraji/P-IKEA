"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import { ScrollControls } from "./scroll-controls";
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
  showControls: boolean;
  header: ReactNode;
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
  showControls,
  header,
  emptyContent,
}: HorizontalScrollerProps) {
  const isRtl = useDirection() === "rtl";
  const viewportRef = useRef<HTMLDivElement>(null);
  // State (not only a ref): the virtualizer must re-render once the element exists,
  // because a child's layout effect runs before the parent's ref is attached.
  const [viewportElement, setViewportElement] = useState<HTMLDivElement | null>(
    null,
  );
  const attachViewport = useCallback((element: HTMLDivElement | null) => {
    viewportRef.current = element;
    setViewportElement(element);
  }, []);

  useDragScroll(viewportElement, !virtualize);

  const scrollByPage = useCallback(
    (step: 1 | -1) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const towardEnd = isRtl ? -1 : 1;
      viewport.scrollBy({
        left: step * towardEnd * viewport.clientWidth * 0.9,
      });
    },
    [isRtl],
  );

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
    <div className="flex flex-col gap-3">
      {(header || showControls) && (
        <div className="flex items-center justify-between gap-4 px-4 md:px-0">
          {header ?? <span />}
          {showControls && (
            <ScrollControls viewport={viewportElement} onStep={scrollByPage} />
          )}
        </div>
      )}
      {emptyContent ? (
        <div className="px-4 md:px-0">{emptyContent}</div>
      ) : (
        <div
          ref={attachViewport}
          className={cn(
            // `relative` contains absolutely positioned descendants (e.g. sr-only text); without it
            // they escape the row's clipping and make the whole page wider than the screen.
            "relative scrollbar-none scroll-px-4 overflow-x-auto overflow-y-hidden overscroll-x-contain motion-safe:scroll-smooth md:scroll-px-0",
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
              scrollElement={viewportElement}
              onKeyDown={onKeyDown}
            />
          ) : (
            <ul
              aria-label={ariaLabel}
              onKeyDown={onKeyDown}
              className="flex w-max gap-3 px-4 pb-1 md:px-0"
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
      className="mx-4 flex gap-3 pb-1 md:mx-0"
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
