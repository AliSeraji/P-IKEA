"use client";

import { useEffect } from "react";
import { LightPage } from "@/components/layout/light-page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <LightPage>
      <section className="mx-auto flex max-w-[576px] flex-col items-center gap-5 px-4 py-24 text-center">
        <h1 className="text-[24px]/[32px] font-bold">مشکلی پیش آمد</h1>
        <p className="leading-[28px] text-muted-foreground">
          در نمایش این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید.
        </p>
        <Button size="lg" onClick={retry}>
          تلاش دوباره
        </Button>
      </section>
    </LightPage>
  );
}
