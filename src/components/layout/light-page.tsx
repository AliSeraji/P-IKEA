import type { ReactNode } from "react";

/**
 * The light look of every page except the home page (owner rule). It must be the page's outermost
 * element: `globals.css` looks for it there to turn the header and the page behind it light too.
 */
export function LightPage({ children }: { children: ReactNode }) {
  return (
    <div data-light-page className="theme-light text-foreground">
      {children}
    </div>
  );
}
