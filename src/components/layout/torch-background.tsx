"use client";

import { useEffect, useRef } from "react";

const TRACKING_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function TorchBackground() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia(TRACKING_QUERY);
    let frame = 0;
    let x = 0;
    let y = 0;
    let visible = false;
    let tracking = false;

    const flush = () => {
      frame = 0;
      root.style.setProperty("--torch-x", `${x}px`);
      root.style.setProperty("--torch-y", `${y}px`);
      root.style.setProperty("--torch-opacity", visible ? "1" : "0");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(flush);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      visible = true;
      schedule();
    };
    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      visible = false;
      schedule();
    };

    const start = () => {
      if (tracking) return;
      tracking = true;
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerout", onPointerOut, { passive: true });
    };
    const stop = () => {
      if (!tracking) return;
      tracking = false;
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      visible = false;
      schedule();
    };
    const sync = () => (media.matches ? start() : stop());

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background light-page:hidden"
    >
      <div className="pattern-layer torch-faint-icons" />
      <div className="pattern-layer torch-faint-letters" />
      <div className="torch-sweep">
        <div className="torch-sweep-scene">
          <div className="pattern-layer torch-icons" />
          <div className="pattern-layer torch-letters" />
          <div className="pattern-layer torch-edges" />
        </div>
      </div>
      <div className="torch-spot">
        <div className="torch-glow" />
        <div className="torch-shapes torch-icons" />
        <div className="torch-shapes torch-letters" />
        <div className="torch-shapes torch-edges" />
      </div>
    </div>
  );
}
