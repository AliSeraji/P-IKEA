"use client";

import { useEffect } from "react";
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
    <section className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">مشکلی پیش آمد</h1>
      <p className="leading-7 text-muted-foreground">
        در نمایش این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید.
      </p>
      <Button size="lg" onClick={retry}>
        تلاش دوباره
      </Button>
    </section>
  );
}
