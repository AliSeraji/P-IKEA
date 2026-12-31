import { useEffect, useState } from "react";
import { type SearchSuggestions, SUGGESTIONS_ENDPOINT } from "./suggestions";

const TYPING_PAUSE_MS = 200;

type Result = { search: string; suggestions: SearchSuggestions };

/** Asks after a short pause in typing. While you type on, the last answer stays, so nothing flickers. */
export function useSuggestions(text: string): Result | null {
  const [result, setResult] = useState<Result | null>(null);
  const search = text.trim();

  useEffect(() => {
    if (!search) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `${SUGGESTIONS_ENDPOINT}?${new URLSearchParams({ q: search })}`,
          { signal: controller.signal },
        );
        if (response.ok) {
          setResult({ search, suggestions: await response.json() });
        }
      } catch {
        // Offline, or replaced by newer text. Enter still opens the results page.
      }
    }, TYPING_PAUSE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const isSameSearch =
    search !== "" &&
    result !== null &&
    (search.startsWith(result.search) || result.search.startsWith(search));
  return isSameSearch ? result : null;
}
