"use client";

import { useEffect } from "react";

const DRAG_THRESHOLD_PX = 6;
const SETTLE_FALLBACK_MS = 600;

/**
 * Distance to scroll so the nearest item lines up with the start edge (the row's snap position).
 * The last items can't reach that edge: for them the row stops at its end.
 */
function distanceToNearestItem(viewport: HTMLElement): number {
  const style = getComputedStyle(viewport);
  const padding = parseFloat(style.scrollPaddingInlineStart) || 0;
  const isRtl = style.direction === "rtl";
  const bounds = viewport.getBoundingClientRect();
  const range = viewport.scrollWidth - viewport.clientWidth;
  const lowest = (isRtl ? -range : 0) - viewport.scrollLeft;
  const highest = (isRtl ? 0 : range) - viewport.scrollLeft;
  let nearest = Infinity;
  for (const item of viewport.querySelectorAll("[data-scroller-item]")) {
    const rect = item.getBoundingClientRect();
    const toStartEdge = isRtl
      ? rect.right - (bounds.right - padding)
      : rect.left - (bounds.left + padding);
    const distance = Math.min(Math.max(toStartEdge, lowest), highest);
    if (Math.abs(distance) < Math.abs(nearest)) nearest = distance;
  }
  return Number.isFinite(nearest) ? nearest : 0;
}

/**
 * Lets a mouse drag the row sideways; touch and trackpads already scroll natively.
 * `data-dragging` turns snapping off (in CSS) until the row has settled on an item,
 * otherwise the browser would jump to the snap position on release.
 */
export function useDragScroll(viewport: HTMLElement | null, snaps: boolean) {
  useEffect(() => {
    if (!viewport) return;
    let pointerId: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let pointerX = 0;
    let dragging = false;
    let frame = 0;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const finishSettling = () => {
      clearTimeout(settleTimer);
      viewport.removeEventListener("scrollend", finishSettling);
      viewport.removeAttribute("data-dragging");
    };
    const flush = () => {
      frame = 0;
      viewport.scrollLeft = startScroll - (pointerX - startX);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (pointerId === null) dragging = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      finishSettling();
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerX = event.clientX;
      if (!dragging) {
        if (Math.abs(pointerX - startX) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.setAttribute("data-dragging", "");
      }
      if (!frame) frame = requestAnimationFrame(flush);
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      if (!dragging) return;
      if (frame) {
        cancelAnimationFrame(frame);
        flush();
      }
      if (!snaps) return finishSettling();
      viewport.addEventListener("scrollend", finishSettling);
      settleTimer = setTimeout(finishSettling, SETTLE_FALLBACK_MS);
      const reduceMotion = matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      viewport.scrollBy({
        left: distanceToNearestItem(viewport),
        behavior: reduceMotion ? "instant" : "smooth",
      });
    };
    // A drag that ends over a card must not open it.
    const onClick = (event: MouseEvent) => {
      if (!dragging) return;
      dragging = false;
      event.preventDefault();
      event.stopPropagation();
    };
    // Links and images would otherwise start a native drag and cancel the pointer.
    const onDragStart = (event: DragEvent) => event.preventDefault();

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerEnd);
    viewport.addEventListener("pointercancel", onPointerEnd);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("dragstart", onDragStart);
    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerEnd);
      viewport.removeEventListener("pointercancel", onPointerEnd);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("dragstart", onDragStart);
      cancelAnimationFrame(frame);
      finishSettling();
    };
  }, [viewport, snaps]);
}
