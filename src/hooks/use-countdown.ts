"use client";

import { useEffect, useState } from "react";

/** Whole seconds left until `deadline` (epoch ms), ticking once per second. */
export function useCountdown(deadline: number | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadline]);

  return deadline === null
    ? 0
    : Math.max(0, Math.ceil((deadline - now) / 1000));
}
