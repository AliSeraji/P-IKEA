"use client";

import Link from "next/link";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/features/auth/components/logout-button";
import { toNationalPhone } from "@/lib/auth/phone";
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
  const { logout, pending } = useLogout();

  if (!user) {
    return (
      <Button
        asChild
        variant="secondary"
        size="lg"
        className="h-[40px] rounded-full px-4"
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
    toPersianDigits(toNationalPhone(user.phone));

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size="lg"
          className="h-[40px] max-w-[192px] rounded-full px-4"
        >
          <UserRound aria-hidden />
          <span className="truncate">{displayName}</span>
          <ChevronDown aria-hidden className="size-[14px]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[208px]">
        <DropdownMenuLabel>حساب کاربری</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ACCOUNT_LINKS.map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={pending} onSelect={logout}>
          <LogOut aria-hidden className="rtl:-scale-x-100" />
          خروج
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
