"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * For a light section on a dark page (pages that are light as a whole use `LightPage` instead).
 * Put it as a child of the section: while that section is behind the site header, the header
 * gets `data-theme="light"` (light bar, dark logo and icons). Everywhere else the header
 * keeps its dark look. The cleanup also runs when the page is left or hidden.
 */
export function HeaderLightArea() {
  const markerRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const area = markerRef.current?.parentElement;
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!area || !header) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top, bottom } = area.getBoundingClientRect();
      const middle = header.offsetHeight / 2;
      if (top <= middle && bottom > middle) header.dataset.theme = "light";
      else delete header.dataset.theme;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      delete header.dataset.theme;
    };
  }, []);

  return <span ref={markerRef} hidden />;
}
