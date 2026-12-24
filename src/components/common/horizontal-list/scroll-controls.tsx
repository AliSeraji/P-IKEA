"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const AT_START = 1;
const AT_END = 2;

/** Which ends the row is at, as a bitmask: scrolling re-renders only when it changes. */
function readEdges(viewport: HTMLElement): number {
  const offset = Math.abs(viewport.scrollLeft);
  const atStart = offset <= 1;
  const atEnd = offset + viewport.clientWidth >= viewport.scrollWidth - 1;
  return (atStart ? AT_START : 0) | (atEnd ? AT_END : 0);
}

function useScrollEdges(viewport: HTMLElement | null) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!viewport) return () => {};
      viewport.addEventListener("scroll", onChange, { passive: true });
      const resizeObserver = new ResizeObserver(onChange);
      resizeObserver.observe(viewport);
      if (viewport.firstElementChild) {
        resizeObserver.observe(viewport.firstElementChild);
      }
      return () => {
        viewport.removeEventListener("scroll", onChange);
        resizeObserver.disconnect();
      };
    },
    [viewport],
  );
  const edges = useSyncExternalStore(
    subscribe,
    () => (viewport ? readEdges(viewport) : AT_START),
    () => AT_START,
  );
  return {
    atStart: (edges & AT_START) !== 0,
    atEnd: (edges & AT_END) !== 0,
  };
}

type ScrollControlsProps = {
  viewport: HTMLElement | null;
  onStep: (step: 1 | -1) => void;
};

export function ScrollControls({ viewport, onStep }: ScrollControlsProps) {
  const { atStart, atEnd } = useScrollEdges(viewport);

  return (
    <div
      hidden={atStart && atEnd}
      className="hidden shrink-0 items-center gap-1 pointer-fine:flex"
    >
      <Button
        type="button"
        variant="secondary"
        size="icon-sm"
        aria-label="قبلی"
        onClick={() => onStep(-1)}
        disabled={atStart}
      >
        <ChevronLeft aria-hidden className="rtl:-scale-x-100" />
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="icon-sm"
        aria-label="بعدی"
        onClick={() => onStep(1)}
        disabled={atEnd}
      >
        <ChevronRight aria-hidden className="rtl:-scale-x-100" />
      </Button>
    </div>
  );
}
