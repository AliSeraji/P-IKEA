import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchForm({ className }: { className?: string }) {
  return (
    <form
      action="/search"
      method="get"
      role="search"
      className={cn("relative w-full", className)}
    >
      <label htmlFor="site-search" className="sr-only">
        جستجو در محصولات
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id="site-search"
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="جستجو در محصولات، مثلاً کمد یا قفسه کتاب"
        className="h-10 rounded-full bg-background/60 ps-9"
      />
    </form>
  );
}
