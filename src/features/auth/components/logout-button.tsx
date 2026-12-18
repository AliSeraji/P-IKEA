"use client";

import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/components/common/loader";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store";
import { logoutAction } from "../actions";

export function useLogout() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const logout = () =>
    startTransition(async () => {
      await logoutAction();
      useAppStore.getState().signOut();
      router.replace("/");
      router.refresh();
    });

  return { logout, pending };
}

export function LogoutButton({
  children = "خروج از حساب",
}: {
  children?: ReactNode;
}) {
  const { logout, pending } = useLogout();
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={pending}
      onClick={logout}
    >
      {pending ? <Loader variant="inline" label="در حال خروج…" /> : null}
      {children}
    </Button>
  );
}
