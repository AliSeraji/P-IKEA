# Decisions

One short dated entry per decision: what and why.

## 2026-12-13 — Git repository re-initialized as SHA-256
The GitHub remote (`AliSeraji/P-IKEA`) uses SHA-256 object format; the local repo was SHA-1 with no commits, so fetching failed. Re-initialized locally with `--object-format=sha256` on `main`, tracking `origin/main`. The old empty `.git` was moved out of the repo. The remote's `.gitignore` was kept and extended.

## 2026-12-13 — Next.js 16.5 with Cache Components and Partial Prefetching
`create-next-app` 16.5 enables `cacheComponents` and `partialPrefetching` by default; kept them. Consequences: data functions use `"use cache"` + `cacheLife()` instead of `revalidate` (ISR equivalent); runtime APIs must be inside `<Suspense>`; routes stay mounted in `<Activity>` after navigation, so transient UI must close on navigation; `middleware.ts` is now `proxy.ts` (Phase 2).

## 2026-12-13 — shadcn/ui: Radix base, `radix-nova` preset, RTL on
Radix primitives are mature and include everything needed later (InputOTP, Sheet, NavigationMenu). The shadcn CLI's RTL mode generates logical-property classes. Icons: lucide.

## 2026-12-13 — Dark neutral theme on design tokens
The brief sets the background to `#454749` (dark). The app uses a single dark theme where all colors are CSS variables in `globals.css`; content surfaces (`--card`, `--popover`) are darker than the background so text stays readable over the pattern. White text on `#454749` is ≈ 9.6:1 (WCAG AAA). Token values are provisional until the designer confirms (see open questions).

## 2026-12-13 — Torch background: pattern tiled at native size
The SVG (1728×730) is used as a CSS `mask-image` on token-colored layers, never inlined. It is **tiled** (`mask-repeat: repeat`) at its native size (`mask-size: 1728px 730px`) instead of `cover`: cover would scale the motif up on ultrawide screens and down to unreadable on phones, and would distort relative spacing between breakpoints. Tiling keeps a constant motif size everywhere. Torch position is written to CSS variables inside `requestAnimationFrame`; no React state. Touch / reduced-motion: faint pattern plus a static soft highlight.

## 2026-12-13 — Zustand: module-level root store with `skipHydration`
The store is created once at module level and used only from Client Components, so the server never holds per-user state (server components never import it). `persist` uses `skipHydration: true`; `StoreHydrator` calls `rehydrate()` after mount and sets `hasHydrated`, so server HTML and the first client render are identical (no hydration warnings). Only `guestCart` and `guestWishlist` are persisted.

## 2026-12-13 — Database: Drizzle + SQLite (installed in Phase 2)
Drizzle has no code-generation engine binary, works with plain TypeScript types, and maps cleanly behind repository interfaces. Phase 1 defines only the domain types and repository interfaces; the driver is installed when auth needs persistence.

## 2026-12-13 — Lottie loader: placeholder animation is hand-written JSON
A tiny Lottie JSON (`public/animations/loader.json`) was authored in-repo instead of downloading third-party files. The path is the single constant `LOADER_ANIMATION_SRC` in `src/lib/config.ts`; replacing that file (or changing the constant to a `.lottie` file) is the only step when the designer's animation arrives.

## 2026-12-13 — Branding: not the official IKEA store
"IKEA" is used only descriptively (e.g. "خرید محصولات ایکیا در شیراز"). No IKEA logo, no "official"/"IKEA Iran" wording. The brand name is a marked placeholder in `src/lib/config.ts` until provided.

## 2026-12-13 — Tests: Vitest
Fast, ESM/TypeScript-native, no Babel config. Pure logic (formatters, normalization, JSON-LD builders, later auth/cart rules) is unit-tested in `*.test.ts` files next to the code.

## 2026-12-13 — HorizontalList virtualizes above 30 items
Rows with ≤ 30 items render natively (best for scroll-snap and SEO: all links in HTML). Above 30, `@tanstack/react-virtual` virtualizes horizontally. Arrow scrolling uses `scrollBy` with a direction sign derived from the computed `direction` so it is RTL-correct.

## 2026-12-13 — Lottie WASM runtime is self-hosted
`@lottiefiles/dotlottie-web` loads its WASM from jsDelivr/unpkg by default; public CDNs can be slow or blocked for Iranian users and add a third-party dependency. `scripts/copy-lottie-wasm.mjs` copies the WASM from `node_modules` to `public/animations/` (postinstall, predev, prebuild; git-ignored) and `setWasmUrl` points to it. It is fetched only when a Lottie loader actually renders.

## 2026-12-13 — Inline loader uses the CSS spinner, not Lottie
The Lottie player wraps its canvas in a `<div>`, which is invalid inside `<button>`/`<p>` (React hydration error). The `inline` variant (≈20px, used in buttons) renders only the CSS spinner; `page` and `section` use Lottie.

## 2026-12-13 — HorizontalList: server-renderable shell + client scroller
`renderItem` is a function and cannot cross the server→client boundary, so `HorizontalList` (no `"use client"`) renders items to nodes and passes them to the client `HorizontalScroller`. This keeps rows usable from Server Components with server-rendered item HTML.
Details learned while verifying:
- The virtualizer gets its scroll element through state (callback ref), because a child's layout effect runs before the parent's ref is attached.
- Virtualized items stay in normal flow after a `padding-inline-start` spacer (no absolute positioning): rows keep their natural height and RTL placement comes from layout.
- Virtualized rows disable scroll-snap and scroll anchoring: snapping re-snaps when items unmount and makes the row jump.
- Vertical mouse-wheel is not converted to horizontal scrolling (it would trap page scrolling); trackpads and Shift+wheel scroll natively, and desktop has arrow buttons.

## 2026-12-13 — Directional icons
Convention: author with LTR meaning (`ChevronRight` = forward) and add `rtl:-scale-x-100`. Verified in the browser that forward chevrons point left in RTL.

## 2026-12-13 — Header condenses without JS layout work
The desktop header is `sticky` with a negative `top` equal to the utility-row height, so the utility row scrolls away and the main + category rows stay pinned — pure CSS, no layout shift. A rAF-throttled scroll listener only toggles `data-scrolled` (shadow/border).

## 2026-12-13 — Prices in JSON-LD are emitted in Rial (IRR)
Amounts are stored as integer Toman. schema.org `priceCurrency` requires ISO 4217, which has no Toman code, so JSON-LD offers use IRR (Toman × 10). The UI always shows Toman.

## 2026-12-13 — Sitemap lists only routes that exist
Phase 1 sitemap contains only `/`. Category/product entries are added together with their pages in Phase 3, so the sitemap never lists 404s.
