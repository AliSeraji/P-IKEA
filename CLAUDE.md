# CLAUDE.md

Home-goods storefront for Shiraz, Iran, with an IKEA UAE–sourced catalog. Persian (fa-IR), RTL, prices in Toman, SMS OTP login.

- **Source of truth:** `docs/PROJECT_PROMPT.md` (full brief). Read it before any new phase.
- **Memory:** read `docs/memory/progress.md`, `decisions.md`, `open-questions.md` at the start of every session; update them at the end of every task.
- **Work order:** phases in brief §1. Stop after each phase, summarize, and wait for approval.
- **Branches (owner rule):** the owner controls them. Never create, switch, merge, rename or delete a branch, and never commit or push, without their OK. End every task that changes files by naming the folder, the branch, and whether the work is committed and pushed. Old session copies live in `.claude/worktrees/`; the current code is in the root folder.
- **Next.js version:** 16.5 — APIs differ from older versions. Read `AGENTS.md` and the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16.5 App Router, TypeScript strict, Turbopack, **Cache Components + Partial Prefetching on** |
| UI | React 19, Tailwind CSS v4, shadcn/ui (`radix-nova` preset, RTL enabled, lucide icons) |
| Animation | Tailwind for simple transitions; `motion/react` only for layout/gesture/exit animations |
| Loader | `@lottiefiles/dotlottie-react`, dynamically imported |
| State | Zustand (slices + one root store) |
| Forms | react-hook-form + zod (shared client/server schemas) |
| Lists | `@tanstack/react-virtual` for anything that can exceed ~50 items (rows: ~30) |
| DB (dev) | SQLite via libSQL (`@libsql/client`) + Drizzle, behind repository interfaces |
| Auth | Own implementation: SMS OTP (IPPanel) + argon2 PIN, signed session cookie + DB session. **Switched off for now** (`AUTH_ENABLED`, see Auth) |
| Font | Vazirmatn via `next/font/google` |
| Tests | Vitest |

## Commands

```
npm run dev        # dev server (http://localhost:3000)
npm run build      # production build
npm run start      # serve the build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest (run once)
npm run test:watch
npm run db:generate   # SQL migration from src/lib/db/schema.ts into drizzle/ (applied automatically at server start)
npm run db:migrate    # apply migrations manually
npm run db:studio     # browse the dev database
npm run sms:check     # read-only IPPanel check: sender lines + OTP pattern (never prints the key)
npm run svg:optimize  # split + optimize docs/assets/background-pattern.svg into the icon, letter and letter-edge masks in public/patterns/
npm run lottie:wasm   # copy the Lottie WASM runtime into public/animations/ (also runs on install/dev/build)
```

## Folder structure

```
src/
  app/                 routes, layouts, error/not-found, robots.ts, sitemap.ts
  components/ui/       shadcn primitives (generated; edit sparingly)
  components/common/   shared app components (HorizontalList, Loader, JsonLd, CategoryTile, ProductCard, …)
  components/layout/   Navbar, TorchBackground, MobileNav, …
  features/<domain>/   feature components, hooks, server actions (auth, catalog, search, favorites, cart, checkout, admin)
  store/               zustand root store + slices
  lib/                 config (public), env (server), format, seo/, data/ (cached reads), repositories/, catalog/, cart/
  lib/auth/            phone, OTP, PIN rules/hash, rate limiter, signed tokens, session, DAL, service, sms/
  lib/checkout/        address and shipping rules, placing orders, payment/ (gateways)
  lib/db/              Drizzle schema, client, migrator
  features/auth/       server actions + /auth flow components
drizzle/               generated SQL migrations (commit them)
data/                  dev SQLite file (git-ignored)
  hooks/               client hooks (useMediaQuery, usePrefersReducedMotion)
  types/               domain types (Product, Category, Variant, Price)
  mocks/               JSON fixtures matching the domain types
public/
  patterns/            background pattern (optimized SVG)
  animations/          lottie files (loader)
  sounds/              lamp switch recording (CC0): on and off
  mocks/products/      mock product photos; `ikea/` = photos of the 32 real products (rights: open-questions.md)
docs/
  PROJECT_PROMPT.md    brief
  memory/              progress, decisions, open questions
```

## Conventions

### Rendering
- Server Components by default. `"use client"` only at the smallest interactive leaf.
- Cache Components is on: data access functions use `"use cache"` + `cacheLife(...)` (this replaces `export const revalidate`). Runtime APIs (`cookies`, `headers`, `searchParams`, uncached `params`) must sit inside `<Suspense>`.
- Next 16 renamed `middleware.ts` to `proxy.ts`. `error.tsx` receives `{ error, retry }` (not `reset`).
- Generated route types (`PageProps`, `LayoutProps`) come from `next typegen` (run by `npm run typecheck` and `next build`).
- With Cache Components, routes stay mounted in React `<Activity>` after navigation: transient UI (menus, drawers, popovers) must close on navigation/hide (see `node_modules/next/dist/docs/app/guides/preserving-ui-state.md`). Use `useId` for DOM ids.
- Server data (products, categories) is fetched on the server and passed as props. Never copy it into Zustand.

### Zustand
- One slice file per domain in `src/store/slices/`, typed with `StateCreator<AppState, [...], [], Slice>`.
- One root store `useAppStore` in `src/store/index.ts` combining slices with a single `create()(persist(...))`.
- Persist only `guestCart` and `guestWishlist`. The store uses `skipHydration`; `StoreHydrator` rehydrates after mount and sets `hasHydrated`. Components that show persisted data must check `hasHydrated` (avoids hydration mismatches).
- Always use narrow selectors (`useAppStore((s) => s.x)`) or `useShallow` for several fields. Never subscribe to the whole store.
- The store is only used in Client Components; never import it in server code.

### Components
- Shared components that take render functions (e.g. `HorizontalList`) have no `"use client"`, so Server Components can use them; their interactive part is a separate client component receiving rendered nodes.
- No root `app/loading.tsx`: it hides prerendered pages behind the loader. Put `<Suspense>` + `<Loader />` around the part that waits for request data.
- `<Loader variant="page|section|inline" overlay? />` for full-page and blocking waits; skeletons for content areas.
- Categories are **flat** (owner decision, no subcategories): a category page lists its products directly. Read them with `getCategories()` / `getCategoryBySlug()`; link with `categoryHref()`. Lists of products use `<ProductGrid />` or `HorizontalList`.
- Any scroll container (`overflow-*-auto`) must be `relative`: absolutely positioned descendants such as `sr-only` text otherwise escape it and make the whole page wider than the phone screen.
- Products are shown with `<ProductCard product sizes? />`, same layout on dark (Figma `2006:51`) and light (`2012:144`); the frame, price tag and + button differ through tokens in `globals.css` (see decisions.md 2026-12-29; don't change its frame, backgrounds or radii without the owner). The on/off switch (it plays a recorded lamp switch, `switch-sound.ts`) and dimming appear only when `product.hasLight`. It scales with its width via container units, so set the width on the list item and pass a matching `sizes`. Product links use `productHref()`. Its + is `CartStepper` (opens into − number + while the product is in the cart; `max` stops it at the stock, `label` makes it the product page's wide button).
- Product page: `/products/[slug]`, built from `src/features/catalog/components/`. The content is at most 1232 px wide, on the same edges as the category pages; the photo is 460 px (owner: never size it to the window, no magnifier). `ProductOverview` is the client part (gallery, colours, heart, cart, `BuyBar` below `lg`); `PurchaseFacts` and `ProductHighlights` (passed in as props) and `ProductDetails` are server-only. Colours come from `product.variants`. Shared row widths are in `components/common/product-rows.ts`.
- Lists with filters: `<CategoryListing>` on category pages, `<ProductListing>` on `/search` (`src/features/catalog/components/listing/`). Choices live only in the URL: read and write them with `parseListState` / `listHref`. Colour, material and size groups are in `src/lib/catalog/facets.ts`; a new colour or material name may need adding there. Search matching is in `src/lib/catalog/search.ts`.
- A controlled menu, popover or sheet inside a page closes on leaving it with `useCloseOnHide(setOpen)`.
- Drawers that open and close in a page use `<Disclosure title defaultOpen?>` (animated, content always in the HTML). The heart is `<FavoriteButton productId productName onRemove? />`; the saved products are at `/favorites` (`src/features/favorites/`), which guests can open. Lists that only the browser knows load their products by id with `useProducts` (`src/hooks/`): `CardProduct`s from `GET /api/products?ids=`, `CartProduct`s from `GET /api/cart/products?ids=`. A short message with one action (undo) is `<Snackbar />` inside an always-present `role="status"`.
- Cart: `/cart` and the header's pop-up both read `useCart()` (`src/features/cart/`). The browser stores only product, variant and number; names, prices and limits are joined in `src/lib/cart/items.ts`. How many one order may have is `orderLimit()` everywhere. A logged-in visitor's cart lives on the server: the store changes at once and `cart-sync.ts` sends the changed lines; call `flushCart()` before the server must read the cart. Ask `selectIsCartReady` before calling a cart empty.
- Checkout (`src/features/checkout/`, `src/lib/checkout/`): address → shipping and payment → result. It needs login, so it is closed while `AUTH_ENABLED` is off. `placeOrder` calculates everything again on the server and only compares the total that the customer saw. Orders keep copies of names, prices, address and shipping. A payment gateway is one file that implements `PaymentProvider` (`lib/checkout/payment/`); `mock` is a test page that moves no money, and every page says so.
- Shipping methods and prices are data, set by the admin at `/admin/shipping`; never put a price in code. The rules are in `lib/checkout/shipping.ts`.
- Admin: wrap a page in `<AdminPage>` and list it in `ADMIN_SECTIONS`; the page calls `requireAdmin`, and every action goes through `asAdmin`.
- Forms: `TextField`, `SelectField`, `AmountInput` (Toman), `ChoiceCard`, `SubmitButton`, `FormAlert` in `components/common/`, with `useActionRequest` for the server action.
- Every product photo needs the right `background`: `white` keeps a 12 px margin inside the card's frame (4% on the product page), `studio` (plain light backdrop) and `scene` fill it. Card prices use `font-price` (Daal once its files are supplied, Vazirmatn until then), without a text shadow.
- Mock products with a `source` are real IKEA UAE products (4 per category, first in `src/mocks/products.json`); the rest are samples. `dimensions` are number + unit: format them with Persian digits. Prices in Toman are placeholders until the owner gives the AED rate and markup.
- Figma designs: file `VB67tiRNQf2j5Rn861ytNR` (home page, frame `5:2`) and `G6EMaPf6OBPGrR2EUwAl0B` (card and stepper). The connected Figma account allows only ~6 MCP calls a month: one `get_design_context` per component, and download assets right away (links expire after 7 days).
- Small, composable, reused. Extend an existing component through props before creating a new one.
- `React.memo` for list items/cards; `useMemo`/`useCallback` only where they prevent real work.
- No unnecessary comments: only a non-obvious "why".
- No `any`.

### Styling, RTL, i18n
- `<html lang="fa" dir="rtl">`. Use logical utilities only (`ms-/me-/ps-/pe-/start-/end-/text-start`), never `left/right`.
- Directional icons: author with LTR meaning (`ChevronRight` = forward) and add `rtl:-scale-x-100`.
- **Only the home page is dark; every other page is light** (`#feffff`, owner rule, 2026-12-25; colour 2026-12-29). Wrap a page's whole content in `<LightPage>` as its outermost element (also `error.tsx` / `not-found.tsx`): CSS in `globals.css` then turns the header and the page behind it light, and hides the pattern, without JavaScript. The category menu, the cart popover and the phone bottom bar stay dark. **The search, filter and sort menus follow the header** (owner rule, 2026-12-31): dark over the dark part of the home page, light over its light part and on light pages. Put `data-header-tone` on such a panel. Style something outside the page with the `light-page:` variant.
- The home background is `#101114`; the whole pattern (icons and letters) shows faintly until the mouse torch lights it (on touch screens a blurry beam of light sweeps over it), drawn once and never tiled (owner overrides of brief §6.4; see decisions.md). `.theme-light` holds the light tokens, for the light part of the home page and for `LightPage`. A light section on the home page must contain `<HeaderLightArea />`, so the header turns light (with the dark logo and icons) while it is over it.
- `HorizontalList` spacing is set with CSS variables in `className` (`--row-gap`, `--row-inset`, `--row-title-inset`, `--row-header-gap`). The dark home row, and every home row below 1024 px, runs edge to edge and shows 80% of the last card, cut off by the screen's edge, so people see that it scrolls (`ROW` in `src/components/common/product-rows.ts`). From 1024 px up the light category rows have side margins and whole cards only (`LIGHT_ROW`, Figma `2012:51`, 2026-12-29). No scroll arrows, no footer, and **no visible scrollbar anywhere in the app** (`globals.css`).
- **Fixed widths, heights, text sizes and corner radii are written in px** (owner rule, 2026-12-25: the designer works in px): `w-[176px]`, `size-[44px]`, `text-[14px]/[20px]` (size/line height), `rounded-[10px]`, never `w-44` / `text-sm` / `rounded-lg` / rem. If the element also has a `leading-*` class, write only the size (`text-[14px] leading-none`), otherwise the `/[20px]` replaces it. This includes shadcn components: convert them after adding one. Keep flexible sizes as they are: `rounded-full`, `full`, `auto`, `fit`, fractions, `%`, `vw`/`dvh`, `cqw`, `1.25em` in the inline loader. Ignore the editor hint that suggests the short class name.
- All colors come from CSS variable tokens in `src/app/globals.css` (`--background`, `--card`, `--pattern-faint`, `--pattern-lit`, …). The final design is applied by changing tokens.
- Show numbers/prices with `formatNumber`/`formatToman` from `src/lib/format.ts` (Persian digits). Normalize every numeric input with `toEnglishDigits` before validation.
- Animate only `transform`/`opacity` (one exception: `Disclosure` animates its height, owner request); respect `prefers-reduced-motion` (`motion-safe:`/`motion-reduce:` variants).
- High-frequency events (pointermove, scroll) never call `setState`: write CSS variables or refs inside `requestAnimationFrame`.

### Performance
- Virtualize long lists; paginate/infinite-scroll from the server.
- `next/image` with correct `sizes`, lazy loading and placeholders; `priority` only on the LCP image.
- Dynamic-import heavy client-only code (Lottie, admin, maps). Keep big libraries out of shared layouts.
- Debounce search; keep filter/sort state in URL search params.
- Off-screen home sections use `content-visibility: auto` (`.cv-auto` utility).

### SEO (every page)
- `export const metadata` / `generateMetadata` via `buildMetadata()` from `src/lib/seo/metadata.ts`: unique Persian title (≤ 60 chars) and description (≤ 160), canonical, OG/Twitter.
- JSON-LD builders in `src/lib/seo/json-ld.ts`, rendered with `<JsonLd />`.
- Add every public page to `src/app/sitemap.ts`; private routes are disallowed in `src/app/robots.ts` and `noindex`.
- Missing entities call `notFound()`.
- Use "IKEA" descriptively only; never imply this is the official IKEA store.

### Security
- Secrets are server-only (never `NEXT_PUBLIC_`). Server env is validated with zod in `src/lib/env.ts`; import it only from server code.
- No secrets in code or git (`.env*.local` is git-ignored).
- Never log OTP codes (except the dev `ConsoleSmsProvider`), PINs, the IPPanel key or session tokens.

### Auth
- `AUTH_ENABLED` (default `false`) is the master switch; the owner turned login off while testing on Vercel. Off: everyone is a guest, account/login links are hidden, `/auth` shows a notice, the server actions refuse, and nothing opens the database. Don't delete the auth code. The flag is read into prerendered pages: rebuild/redeploy after changing it.
- `DEMO_MODE` shows the shop before it opens (Vercel, for the owner's designer): login on, the code on screen instead of an SMS (in development also in the terminal), sample shipping methods, no search engines. Anyone can log in with any number, so the app refuses it together with real SMS or a real gateway. **When the gateway or the domain arrives, do the list "Going live" in `docs/memory/open-questions.md`.**
- The tables are created by `prepareDatabase()` in `lib/db/client.ts`: at server start on this computer (in development also when the database is first opened, so no restart is needed after switching login on), and on Vercel by `scripts/prepare-db.mjs` before the build (never at start: several servers start at once and collide).
- Several writes that belong together go into one `db.batch([...])`. **Never `db.transaction()`**: two of them at once freeze the server for seconds and then fail (libSQL). `sqlite/shop.test.ts` runs the repositories against a real in-memory database.
- Auth code that touches the database is loaded with `await import()` behind the flag (`dal.ts`, `features/auth/actions.ts`, `instrumentation.ts`). Auth repositories live in `src/lib/repositories/auth.ts`, those of cart, addresses, shipping and orders in `shop.ts`; never import these files (or `lib/db`) from catalog or layout code.
- Read the user with `getCurrentUser()`; guard pages/actions with `requireUser(returnTo)` / `requireAdmin(returnTo)` from `src/lib/auth/dal.ts`. `proxy.ts` is only an optimistic gate — **every** protected page, action and route handler re-checks on the server.
- Session reads must sit inside `<Suspense>` (they read cookies). Users only ever see their own data: filter every query by the session user id.
- Auth error messages stay generic (never reveal whether a number is registered).
- Shared zod schemas live in `src/lib/auth/schemas.ts`; numeric inputs (phone, OTP, PIN) accept Persian/Arabic digits. Use `DigitCodeInput` for 6-digit fields.
- Tunable limits (OTP TTL, attempts, rate limits, session length) are in `src/lib/auth/constants.ts`.
- Redirect targets from the URL go through `safeRedirectPath()`.

## Environment variables

See `.env.example`. Copy it to `.env.local`.

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical origin for metadata, sitemap, JSON-LD |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | public | Optional Search Console token |
| `AUTH_ENABLED` | server | `true` / `false` (default). Login/sign-up switch; when `true`, `SESSION_SECRET` is required |
| `SMS_PROVIDER` | server | `console` (dev) or `ippanel` |
| `IPPANEL_API_KEY` | server, secret | Required when `SMS_PROVIDER=ippanel` |
| `IPPANEL_SENDER_NUMBER` | server | Required when `SMS_PROVIDER=ippanel`; must be one of the account's lines from `npm run sms:check`, e.g. `+985000125475` |
| `IPPANEL_PATTERN_CODE` | server | `efa0jtbqficph9i` — do not change. Its OTP placeholder is `%user_code%` (`IPPANEL_OTP_PARAM`; owner override of the brief) |
| `SESSION_SECRET` | server, secret | ≥ 32 chars; signs sessions and keys OTP hashes (required for auth) |
| `ADMIN_PHONE_NUMBERS` | server | Comma-separated E.164 numbers bootstrapped as admins |
| `DEMO_MODE` | server | `true` / `false` (default). Turns login on without SMS, for showing the shop; see Auth |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN` | server, secret | libSQL URL, default `file:./data/dev.db`; online with a token on Vercel. `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` (filled in by Vercel's Turso integration) work too |
| `PAYMENT_PROVIDER` | server | `mock` (default, test payments). The real gateway is not chosen yet |
| `TRANSLATOR_PROVIDER`, `TRANSLATOR_API_KEY` | server | Importer translation (Phase 6) |

## Definition of done (every phase)
`npm run build`, `npm run lint` and `npm test` pass; strict TS, no `any`; mobile + desktop, RTL correct, no layout shift, no hydration warnings; new public pages have metadata, canonical, JSON-LD and sitemap entries; `CLAUDE.md` and `docs/memory/*` updated.
