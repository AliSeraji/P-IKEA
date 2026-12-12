"use client";

import Link from "next/link";
import { ChevronDown, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toPersianDigits } from "@/lib/format";
import { useAppStore } from "@/store";

const ACCOUNT_LINKS = [
  { href: "/account", label: "داشبورد" },
  { href: "/account/orders", label: "سفارش‌ها" },
  { href: "/account/wishlist", label: "علاقه‌مندی‌ها" },
  { href: "/account/addresses", label: "آدرس‌ها" },
  { href: "/account/profile", label: "اطلاعات حساب" },
] as const;

export function AccountButton() {
  const user = useAppStore((state) => state.user);

  if (!user) {
    return (
      <Button
        asChild
        variant="secondary"
        size="lg"
        className="h-10 rounded-full px-4"
      >
        <Link href="/auth">
          <UserRound aria-hidden />
          <span>ورود / ثبت‌نام</span>
        </Link>
      </Button>
    );
  }

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    toPersianDigits(user.phone.replace(/^\+98/, "0"));

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="lg"
          className="h-10 max-w-48 rounded-full px-4"
        >
          <UserRound aria-hidden />
          <span className="truncate">{displayName}</span>
          <ChevronDown aria-hidden className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>حساب کاربری</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ACCOUNT_LINKS.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
