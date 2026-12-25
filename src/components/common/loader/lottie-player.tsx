"use client";

import {
  type DotLottie,
  DotLottieReact,
  setWasmUrl,
} from "@lottiefiles/dotlottie-react";
import { useCallback, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { LOADER_ANIMATION_SRC, LOTTIE_WASM_URL } from "@/lib/config";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

setWasmUrl(LOTTIE_WASM_URL);

type Status = "loading" | "ready" | "error";

export default function LottiePlayer() {
  const reducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState<Status>("loading");

  const handleInstance = useCallback((instance: DotLottie | null) => {
    if (!instance) return;
    instance.addEventListener("load", () => setStatus("ready"));
    instance.addEventListener("loadError", () => setStatus("error"));
  }, []);

  return (
    <>
      {status !== "ready" && <Spinner className="absolute inset-0" />}
      {status !== "error" && (
        <DotLottieReact
          src={LOADER_ANIMATION_SRC}
          loop
          autoplay={!reducedMotion}
          dotLottieRefCallback={handleInstance}
          className={cn(
            // The animation is drawn in white.
            "absolute inset-0 size-full in-[.theme-light]:brightness-0",
            status !== "ready" && "opacity-0",
          )}
        />
      )}
    </>
  );
}
