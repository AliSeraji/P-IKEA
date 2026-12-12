# Progress

Status: ✅ done · 🔄 in progress · ⬜ todo

## Phase 1 — Foundation ✅ (2026-12-13, awaiting review)
- ✅ Git repo aligned with remote (SHA-256, `main`), `.gitignore` extended, `.env.example`
- ✅ Next.js 16.5 (Cache Components + Partial Prefetching) + TS strict + Tailwind v4 + shadcn/ui (Radix, RTL)
- ✅ `CLAUDE.md`, `docs/memory/*`
- ✅ Dark design tokens (`globals.css`), Vazirmatn via `next/font`, `<html lang="fa" dir="rtl">`, `DirectionProvider`
- ✅ Server env validation with zod (`src/lib/env.ts`, loaded in `instrumentation.ts`)
- ✅ Format/digit utils (Persian digits, Toman, digit normalization)
- ✅ Domain types (`Product`, `Category`, `Variant`, `Price`, `SessionUser`, `CartLine`), mock categories (8 top-level, 23 sub)
- ✅ Repository interfaces (`CategoryRepository`, `ProductRepository`) + mock category repository; cached `getCategoryTree()`
- ✅ Zustand root store with auth/cart/wishlist/ui slices, persistence of guest cart/wishlist, `StoreHydrator`, selectors
- ✅ Navbar: sticky condensing header, mega-menu (desktop), category drawer (mobile), search form (GET `/search`), cart button + mini-cart popover, account button (login link / user menu)
- ✅ Mobile bottom nav (Home, Categories, Search, Cart, Account) with active state and cart badge
- ✅ Footer: category links, customer links, Shiraz address/contact placeholders, trust-badge placeholders, "not official IKEA" note
- ✅ TorchBackground (mask-based, rAF, no React state; off for touch / reduced motion)
- ✅ Loader (`page`/`section` Lottie, `inline` spinner), self-hosted Lottie WASM, placeholder animation, `app/loading.tsx`
- ✅ HorizontalList (generic, RTL arrows, keyboard, skeleton/empty states, virtualization > 30)
- ✅ SEO base: `buildMetadata` + title templates, JSON-LD builders (Organization, WebSite+SearchAction, LocalBusiness, BreadcrumbList, Product), `robots.ts`, `sitemap.ts`, custom 404, error page
- ✅ Unit tests: format, category tree, cart lines, JSON-LD (17 tests)
- ✅ `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` pass; checked in the browser (desktop + mobile, no hydration warnings from app code)

### Notes for later phases
- Phase 2: `middleware.ts` is `proxy.ts` in Next 16. Wire `AccountButton` logout + session → `setUser`. Install Drizzle + SQLite.
- Phase 3: add category/product entries to `sitemap.ts`; replace demo home rows with data-driven rows; search suggestions in the navbar; `ProductCard` with `next/image`.
- Phase 4: mini-cart line previews; server cart sync + guest merge (`src/lib/cart/lines.ts` has the line helpers).

## Phase 2 — Login & sign-up (SMS OTP + PIN) ⬜
## Phase 3 — Catalog ⬜
## Phase 4 — Cart & checkout ⬜
## Phase 5 — User account ⬜
## Phase 6 — Admin panel + IKEA importer ⬜
## Phase 7 — Discount codes ⬜
