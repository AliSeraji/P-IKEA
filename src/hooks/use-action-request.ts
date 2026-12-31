"use client";

import { useState, useTransition } from "react";

type Failure = { ok: false; error: string; retryAfterSeconds?: number };

/** Runs a server action in a transition and keeps its error message. */
export function useActionRequest() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run<T extends { ok: boolean }>(
    action: () => Promise<T | Failure>,
    onResult: (result: T | Failure) => void,
  ) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) setError((result as Failure).error);
        onResult(result);
      } catch {
        setError(
          "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.",
        );
      }
    });
  }

  return { pending, error, setError, run };
}
