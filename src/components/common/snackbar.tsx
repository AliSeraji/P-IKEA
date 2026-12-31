"use client";

import { type ReactNode, useEffect } from "react";

const VISIBLE_MS = 8000;

type SnackbarProps = {
  message: ReactNode;
  actionLabel: string;
  onAction: () => void;
  /** Must not change between renders: a new one starts the time again. */
  onClose: () => void;
};

/**
 * A short message with one action, at the bottom of the screen. Render it inside an element with
 * `role="status"` that is always there, so screen readers announce it.
 */
export function Snackbar({
  message,
  actionLabel,
  onAction,
  onClose,
}: SnackbarProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom)+12px)] z-30 flex justify-center px-[16px] md:bottom-[24px]">
      <div className="pointer-events-auto flex min-h-[52px] max-w-[480px] animate-in items-center gap-[12px] rounded-[10px] bg-foreground py-[4px] ps-[16px] pe-[4px] text-[14px]/[22px] text-background shadow-lg duration-200 fade-in-0 slide-in-from-bottom-4 motion-reduce:animate-none">
        <p className="min-w-0 flex-1 py-[6px]">{message}</p>
        <button
          type="button"
          onClick={onAction}
          className="h-[44px] shrink-0 cursor-pointer rounded-[8px] px-[12px] font-bold underline underline-offset-[6px] outline-none focus-visible:ring-2 focus-visible:ring-background"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
