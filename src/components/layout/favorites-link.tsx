"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FAVORITES_LABEL,
  FAVORITES_PATH,
} from "@/features/favorites/favorites";
import { CountBadge, countLabel, useFavoritesCount } from "./count-badge";

export function FavoritesLink() {
  const count = useFavoritesCount();

  return (
    <Button asChild variant="ghost" size="icon-lg" className="relative">
      <Link
        href={FAVORITES_PATH}
        aria-label={countLabel(FAVORITES_LABEL, count)}
      >
        <Heart aria-hidden className="size-[20px]" />
        <CountBadge count={count} />
      </Link>
    </Button>
  );
}
