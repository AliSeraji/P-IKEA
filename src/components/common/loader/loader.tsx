"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

const LottiePlayer = dynamic(() => import("./lottie-player"), {
  ssr: false,
  loading: () => <Spinner className="absolute inset-0" />,
});

export type LoaderVariant = "page" | "section" | "inline";

const containerClasses: Record<LoaderVariant, string> = {
  page: "flex min-h-[60dvh] w-full items-center justify-center",
  section: "flex min-h-[192px] w-full items-center justify-center",
  inline: "inline-flex align-middle",
};

const boxClasses: Record<LoaderVariant, string> = {
  page: "size-[96px]",
  section: "size-[64px]",
  inline: "size-[1.25em]",
};

type LoaderProps = {
  variant?: LoaderVariant;
  /** Covers the viewport and blocks interaction (submissions, payment redirects). */
  overlay?: boolean;
  label?: string;
  className?: string;
};

export function Loader({
  variant = "section",
  overlay = false,
  label = "در حال بارگذاری…",
  className,
}: LoaderProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        containerClasses[variant],
        overlay &&
          "fixed inset-0 z-50 min-h-0 bg-background/75 backdrop-blur-sm",
        className,
      )}
    >
      <span
        className={cn("relative shrink-0 text-foreground", boxClasses[variant])}
      >
        {/* The Lottie player wraps its canvas in a <div>, which is invalid inside buttons and text. */}
        {variant === "inline" ? (
          <Spinner className="absolute inset-0" />
        ) : (
          <LottiePlayer />
        )}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
