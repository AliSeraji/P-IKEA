"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  openAudio,
  playSwitchSound,
  preloadSwitchSounds,
} from "./switch-sound";

const SWITCH_IMAGE =
  "absolute inset-0 size-full transition-opacity duration-150 ease-out motion-reduce:transition-none";

/** Turns the lamp in the photo on and off; the card reads `data-light` through CSS `:has()`, so only this leaf re-renders. */
export function LightSwitch({ productName }: { productName: string }) {
  const [isOn, setIsOn] = useState(true);

  useEffect(preloadSwitchSounds, []);

  function toggle() {
    setIsOn(!isOn);
    playSwitchSound(!isOn);
  }

  return (
    <button
      type="button"
      aria-pressed={isOn}
      aria-label={`روشن بودن نور ${productName}`}
      data-light={isOn ? "on" : "off"}
      onPointerDown={openAudio}
      onClick={toggle}
      className="relative grid size-(--tab-h) place-items-start justify-center rounded-b-[2px] bg-product-frame/78 pt-[calc(var(--tab-h)*0.133)] backdrop-blur-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        aria-hidden
        className="relative h-[calc(var(--tab-h)*0.7)] w-[calc(var(--tab-h)*0.333)]"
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
