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
- Phase 3: add category/product entries to `sitemap.ts`; replace demo home rows with data-driven rows; search suggestions in the navbar; `ProductCard` with `next/image`.
- Phase 4: mini-cart line previews; server cart sync + guest merge (`src/lib/cart/lines.ts` has the line helpers).

## Phase 2 — Login & sign-up (SMS OTP + PIN) ✅ (2026-12-18, awaiting review)
- ✅ SQLite + Drizzle (libSQL): `users`, `otp_challenges`, `sessions`, `rate_limit_events`; migrations in `drizzle/`, applied at startup
- ✅ Repository interfaces + SQLite implementations (`UserRepository`, `OtpChallengeRepository`, `SessionRepository`, `RateLimitStore`)
- ✅ `SmsProvider` interface: `IppanelSmsProvider` (pattern SMS, timeout, failure handling, no secrets in logs) + `ConsoleSmsProvider`
- ✅ Phone normalization to E.164 (Persian/Arabic digits, `09…`, `+98…`, `98…`, `0098…`)
- ✅ OTP: random 6 digits, HMAC-hashed, 2 min TTL, single use, 5 attempts, resend cooldown 60 s
- ✅ PIN: argon2id, trivial-PIN rules, lockout after 5 failures (OTP unlocks), forgot-PIN via OTP
- ✅ Rate limits per number and per IP (send, verify, PIN)
- ✅ Signed session cookie + DB session, `proxy.ts` optimistic gate for `/account`, `/checkout`, `/admin` + server re-check (`requireUser`/`requireAdmin`)
- ✅ Admin bootstrap from `ADMIN_PHONE_NUMBERS`
- ✅ Server actions: send OTP, verify OTP, set/reset PIN, PIN login, logout; `GET /api/auth/session`
- ✅ `/auth` (phone → OTP → PIN login / PIN creation with optional name), safe `?redirect=`; `/account` protected page with logout
- ✅ Header account menu shows the user and has logout; session mirrored into the store
- ✅ Unit tests: phone, OTP, PIN rules, rate limiting, signed tokens, redirect validation, IPPanel provider (88 tests total)
- ✅ Verified in the browser: sign-up, wrong/right OTP, trivial PIN rejected, PIN login with Persian digits, logout, protected redirect, open-redirect blocked, mobile layout

### Notes for later phases
- Phase 4: merge the guest cart into the server cart on login (brief §7.2.7 / §9.3). The hook point is `onSignedIn` in `src/features/auth/components/auth-flow.tsx`; `CartRepository` doesn't exist yet, so Phase 2 keeps the guest cart untouched.
- Phase 5: `/account/security` (change PIN) can reuse `newPinSchema`, `hashPin`, `DigitCodeInput`; the account layout/side menu.
## Phase 3 — Catalog ✅ (closed 2026-12-31)
- ✅ `ProductCard` (`src/components/common/product-card/`) from the owner's Figma "light card" (2026-12-21): photo dimmed by default, light switch reveals it (150 ms), glass price chip in thousands of Toman (`formatTomanParts`), IKEA brand chip, + opens into an animated − quantity + stepper (`CartStepper`, Figma `286:139`), disabled when out of stock; sizes scale with the card through container units (`cqw`)
- ✅ Mock product repository (`src/mocks/products.json`, 6 lamps sharing one photo) + cached `getFeaturedProducts()`; home page "محصولات منتخب" row
- ✅ Flat categories (2026-12-24): `/categories` and `/categories/[slug]` (breadcrumbs + JSON-LD, metadata, sitemap, prerendered); mock catalog of 96 products (12 per category)
- ✅ Mobile layout pass (2026-12-24): page no longer wider than the screen, 4×2 category grid, two-column product grid, 44 px card controls, draggable rows
- ✅ Login switched off behind `AUTH_ENABLED` for Vercel testing (2026-12-24)
- ✅ 32 real IKEA products (4 per category) with photos and full specs in the mock data (2026-12-25), ready for the product page; 96 sample products follow them
- ✅ Search (2026-12-31, awaiting review): `/search?q=`, suggestions while typing in the header panel and on the page, Persian and English
- ✅ Filters, sorting and page numbers on category pages and search results (2026-12-31, awaiting review): category (search only), colour, material, size, price, in stock; one bottom sheet on phones
- ✅ Intro texts of the 8 categories, approved by the owner (2026-12-31), in `src/mocks/categories.json`
- ✅ Product pages `/products/[slug]` from Figma `490:300` (2026-12-29, awaiting review): photo gallery, colours, add to cart, stock strip, description, specs, similar products, metadata + JSON-LD, sitemap entries
- ✅ Product page redesigned (2026-12-31, second version, awaiting review): contained width, 460 px photo with thumbnails, purchase box, heart button, animated spec drawers, room photo beside the specs, price bar on phones and tablets; the + stops at the stock everywhere
- ✅ Favourites page `/favorites` (2026-12-31, awaiting review): saved products with a heart to take them out and an undo, reached from the header (tablet and up) and the phone's bottom bar
- ✅ Turbopack "Access is denied" / `EPERM` errors in `npm run dev` traced to a VS Code extension and fixed in `.vscode/settings.json` (2026-12-31, see decisions.md)

## Phase 4 — Cart & checkout ✅ (2026-12-31, awaiting review; test payment, needs login on)
- ✅ The 4 failing tests in `switch-sound.test.ts` now describe the owner's own recordings (2026-12-31)
- ✅ Cart page `/cart`: photo, name, colour, unit price, − number +, line total, remove with undo; summary with total; notices for sold out, too many and gone products; empty page with the categories
- ✅ The header's cart pop-up lists the three newest products with the total
- ✅ Cart of an account on the server (`cart_lines`), sent as changed lines; the guest cart is added on login, up to the stock
- ✅ Checkout: `/checkout/address` (choose, add, edit), `/checkout/payment` (shipping, review), `/checkout/success|failed/[orderId]` with "pay again"
- ✅ Test payment (`PAYMENT_PROVIDER=mock`): `/checkout/test-payment/[paymentId]` with "paid" and "not paid"; answer at `/api/payments/[paymentId]/callback`
- ✅ Admin page `/admin/shipping`: shipping methods with area (cities, provinces, all Iran), price or "پس‌کرایه", free from an amount, on/off
- ✅ Account page shows the three latest orders; the account menu only links to pages that exist
- ✅ 178 tests; whole purchase tried in the browser with login on (sign-up, merge, refused and paid payment, logout, second customer, 320 to 2560 px)
- ✅ Demo mode for the owner's designer (`DEMO_MODE`): the whole purchase works without SMS and gateway; tried on this computer. `.env.local` has it on here; `.env.vercel.local` has the values to paste into Vercel (both are never committed)
- ✅ Login works on a dev server that was already running when the demo was switched on (tables on first use); the code is also in the terminal
- ✅ Vercel settings: the owner connected Turso and added the demo values (2026-12-31)
- ⬜ Try the whole purchase on the Vercel link
- With login off (the default) checkout is closed and the cart page says so

### Notes for later phases
- **Stock isn't reduced by orders**: products are still a JSON file. Do it in the batch of `completePayment` when products move to the database (Phase 6).
- Phase 5: order list, address list (delete, default), wishlist on the server. Until then the favourites stay in the browser, also after login.
- Phase 6: the admin needs an order list with status changes; until then orders are only in the database (`npm run db:studio`).
- Phase 7: the discount-code field belongs above the total in `OrderSummary`.
- Unpaid orders stay `pending_payment` forever; decide when they expire.
- Consider a bar with the total on phones (`BuyBar`).

## Phase 5 — User account ⬜
## Phase 6 — Admin panel + IKEA importer ⬜
## Phase 7 — Discount codes ⬜

## Design pass — Figma home page (2026-12-24, awaiting review)
- ✅ Header: 60 px glass bar, centered logo, menu / search / cart buttons; category drawer at every size
- ✅ Background pattern near zero, placed as in Figma, never repeated
- ✅ `ProductCard` frames per Figma (dark with light, dark without light, light `tone`); light switch only on `hasLight` products
- ✅ Home: dark "محبوب‌ترین‌ها" row, light section with watermark logo, one row of small cards per category
- ✅ Checked at 1728, 1280, 375 and 320 px
- ⬜ Next: owner's further changes, then Phase 3 (filters, product pages, search)

### 2026-12-25 changes
- ✅ Footer removed, scroll arrows removed, popular row resized to match the other rows (scrolls, whole cards only)

- ✅ Header switches between a dark and a light bar (both 25%) with matching logo and icons; torch easier to see on hover, sliding shine on touch screens (2026-12-25)
- ✅ Fixed widths, heights, text sizes and corner radii written in px everywhere (2026-12-25)
- ✅ Every page except the home page is light (2026-12-25)
- ✅ Rows run edge to edge with the last card cut off at 80%; no scrollbar anywhere in the app (2026-12-27)
- ✅ Light background changed from `#f0f2f2` to `#feffff` (2026-12-29)
- ✅ Category rows on the light part of the home page rebuilt from Figma `2012:51`: side margins, whole cards, divider lines, new price tag and + button on light (2026-12-29)
- ✅ Divider lines above, between and below the category rows removed (owner, 2026-12-31)
