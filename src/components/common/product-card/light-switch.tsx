"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const SWITCH_IMAGE =
  "absolute inset-0 size-full transition-opacity duration-150 ease-out motion-reduce:transition-none";

/** Lights the product photo; the card reads `data-light` through CSS `:has()`, so only this leaf re-renders. */
export function LightSwitch({ className }: { className?: string }) {
  const [isOn, setIsOn] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={isOn}
      aria-label="روشن کردن نور تصویر"
      data-light={isOn ? "on" : "off"}
      onClick={() => setIsOn((value) => !value)}
      className={cn(
        "relative grid size-[max(2.75rem,15cqw)] place-items-start justify-center rounded-b-xs border-x-[0.6px] border-b-[0.6px] border-glass-border bg-linear-to-b from-glass-button-from to-glass-button-to pt-[max(0.375rem,2cqw)] backdrop-blur-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        aria-hidden
        className="relative h-[max(1.95rem,10.5cqw)] w-[max(0.93rem,5cqw)]"
      >
        <Image
          src="/product-card/light-switch-off.svg"
          alt=""
          width={20}
          height={42}
          className={cn(SWITCH_IMAGE, isOn && "opacity-0")}
        />
        <Image
          src="/product-card/light-switch-on.svg"
          alt=""
          width={20}
          height={42}
          className={cn(SWITCH_IMAGE, !isOn && "opacity-0")}
        />
      </span>
    </button>
  );
}
