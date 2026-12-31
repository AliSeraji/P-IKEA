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

## 2026-12-18 — Dev database: SQLite via Drizzle + libSQL
`@libsql/client` (prebuilt native binaries, async API, works on Node 26 without a compiler) with `drizzle-orm/libsql`. `better-sqlite3` was skipped because it needs native builds per Node version. Schema in `src/lib/db/schema.ts`, migrations in `drizzle/` (`npm run db:generate`), applied automatically at server start from `instrumentation.ts`. All access goes through repository interfaces (`src/lib/repositories/auth-types.ts`), so the future backend replaces implementations only.

## 2026-12-18 — Sessions: signed cookie + DB row
Cookie `session` = HMAC-SHA256-signed payload `{sid, uid, role, exp}` (30 days), httpOnly, SameSite=Lax, Secure in production (Safari drops Secure cookies on http://localhost). The DB stores only `sha256(sid)`, so logout/revocation works and a leaked DB can't be replayed. `proxy.ts` (Next 16's middleware) verifies only the signature/expiry/role (no DB, per Next guidance); every protected page and action re-checks the DB through `getCurrentUser`/`requireUser`/`requireAdmin` (`src/lib/auth/dal.ts`). No Auth.js: phone-OTP + PIN doesn't fit its providers well and a small signed session is easier to audit. Session reads call `await io()` before checking expiry so the clock read stays out of Cache Components' static shell.

## 2026-12-18 — OTP and PIN storage
OTP: `crypto.randomInt`, stored as HMAC-SHA256 keyed with `SESSION_SECRET` (a plain hash of a 6-digit code is brute-forceable from a DB leak), 2-minute TTL, single use (atomic `consumed_at` update), max 5 attempts (atomic counter), a new send replaces older codes. PIN: argon2id via `@node-rs/argon2` (prebuilt). PIN login for an unknown number verifies against a dummy hash so timing doesn't reveal registration.

## 2026-12-18 — Rate limits (SQLite sliding window)
`RateLimiter` over a `RateLimitStore` (`rate_limit_events` table; in-memory store for tests). Rules in `src/lib/auth/constants.ts`: send OTP 1/60 s and 3/h per number, 30/h per IP; verify 10/15 min per number, 60/15 min per IP; PIN 5 failures/30 min per number (the lockout), 30 attempts/15 min per IP. Per-IP limits are generous because Iranian mobile carriers use carrier-grade NAT. A failed SMS send releases the per-number hits (no cooldown) but keeps the per-IP hit. PIN failures are counted per phone number whether or not the account exists, so the lockout doesn't reveal registration; a verified OTP clears the lockout. Client IP comes from `X-Forwarded-For` — production must run behind a proxy that sets it.

## 2026-12-18 — Auth flow between OTP and PIN creation
After OTP verification, new users (and users without a PIN, or resetting it) get a 10-minute signed `auth_flow` cookie proving the phone was verified; `completePinSetupAction` requires it. Existing users with a PIN are signed in directly after OTP. The phone step also offers "login with PIN" for everyone (generic error if wrong), so a rate-limited or SMS-less user is never stuck. That link opens a sign-in form with its own phone + PIN fields (the typed phone is only a prefill, never validated first), per owner feedback on 2026-12-18; the phone input is the shared `PhoneField`. As the brief requires, the OTP screen offers the PIN fallback only when the account has a PIN; this tells a requester that the number is registered, but only after a rate-limited OTP send.

## 2026-12-18 — Auth UI
One client `AuthFlow` on `/auth` with steps phone → otp → pin / create_pin; server actions in `src/features/auth/actions.ts` validate with the same zod schemas as the forms (`src/lib/auth/schemas.ts`). `DigitCodeInput` wraps shadcn `InputOTP`: LTR boxes, Persian/Arabic digits accepted and normalized (also on paste), Persian digits displayed, `autocomplete="one-time-code"` for Web OTP autofill, masked mode for PINs. The flow resets in a `useLayoutEffect` cleanup because Cache Components keeps hidden routes mounted. The layout streams a `SessionBridge` (behind `Suspense`) that mirrors the session user into the Zustand store; the store's `signOut()` clears user, user cart and user favorites (guest copies stay).

## 2026-12-18 — IPPanel response handling (unconfirmed)
docs.ippanel.com returned HTTP 502 while building this phase, so the response format couldn't be confirmed. The provider treats any non-2xx status, network error, 10 s timeout, or a body with `meta.status === false` as a failure and logs status/`meta.message_code`/`meta.message` server-side only (never the code or key). To re-check against the docs or a real send (open-questions.md).

## 2026-12-18 — Console SMS provider
`SMS_PROVIDER=console` prints the OTP to the server console, as the brief specifies for development. Never use it in a real deployment: codes would end up in server logs.

## 2026-12-18 — Background #101114, pattern drawn once (supersedes the tiling and #454749 entries)
Owner correction: the page background is `#101114`, and the pattern must not repeat. The SVG is now one copy scaled to **cover** the viewport and centered (`mask-repeat: no-repeat`). Its size and offset are CSS variables computed from the viewport (`--pattern-width/height/offset-x/offset-y` in `globals.css`) so the faint layer and the torch layer, which is a small moving box, use exactly the same geometry and stay aligned. On narrow portrait screens only the middle of the pattern shows, at roughly native scale. Surfaces (`--card`, `--header`, …) are now lighter than the background (elevated dark UI); white text on `#101114` is ≈ 18.7:1.

## 2026-12-18 — IPPanel response format confirmed from the Edge docs
Source: https://ippanelcom.github.io/Edge-Document/docs/send/pattern/ (owner-provided; docs.ippanel.com was down). It matches the implementation: `POST https://edge.ippanel.com/v1/api/send`, raw key in `Authorization`, E.164 `from_number` and `recipients` (one recipient), `params` keys must match the pattern's placeholders. Success is `{data:{message_outbox_ids:[…]}, meta:{status:true, message_code:"200-1"}}`; errors are `{data:null, meta:{status:false, message_code:"400-x", errors:{…}}}`. The provider now requires `meta.status === true` for success (a 2xx body without it counts as a failure).

## 2026-12-18 — OTP goes in `params.user_code` (owner override of brief §7.1)
The owner confirmed pattern `efa0jtbqficph9i` uses the placeholder `%user_code%`, not `code` as the brief states. The provider sends `params: { user_code: otp }`; the name is `IPPANEL_OTP_PARAM` in `src/lib/auth/constants.ts`. The pattern code itself is unchanged.

## 2026-12-18 — IPPanel sender line and OTP format
`npm run sms:check` (read-only: lists the account's lines and the pattern) showed the account's pattern lines are `+985000125475` and `+983000505` (alias "اطلاع‌رسانی و پترن"); the value first entered (`+985000125675`) was a typo, which caused `400-2 "سر شماره ارسالی معتبر نمی باشد"`. `.env.local` now uses `+985000125475`. Pattern `efa0jtbqficph9i` is active, type `otp`, shared, with one variable `user_code` of type **integer**, so OTPs are generated in 100000–999999 (no leading zero that an integer would drop).

## 2026-12-21 — ProductCard from the Figma "light card"
Source: Figma `HOME-SHOP (Copy)`, node `341:239` (variants light=off / light=on). Owner choices (2026-12-21):
- **Every card starts dimmed** (82% black overlay); the light switch reveals the photo, 150 ms ease-out, as in the prototype. The switch is a client leaf (`aria-pressed`, `data-light`); the card reads it with CSS `:has()`, so the card itself stays a Server Component.
- **IKEA logo kept on the brand chip**, by explicit owner decision, despite brief §439 ("no IKEA logo as ours"). It marks the product's brand, not the store; the footer's "not official IKEA" note stays. Revisit if a legal review says otherwise.
- **Vazirmatn instead of the design's "Daal" font** (no licence/web files).
- **No visible product name**, as designed: the name is in the link's screen-reader text and the image alt.
- Layout is kept as drawn (price chip and + on the left, switch on the right in RTL), written with logical utilities (`end-*`, `pe-*`).
- Proportions follow the 400×460 frame through container units (`@container` + `cqw`); text uses `clamp()` so it stays readable at 256 px (phones). Colors are tokens in `globals.css` (`--glass-*`, `--product-*`).
- Price chip shows thousands of Toman (`۵٬۶۵۰ / هزار تومان`) via `formatTomanParts`; up to 3 decimals so non-round prices stay exact.
- The + adds the first variant (or none) with quantity 1; a polite live region announces it. Out-of-stock disables it.

## 2026-12-24 — Login switched off with `AUTH_ENABLED` (owner request)
SMS login got in the way of testing on Vercel, so it is deactivated, not deleted. `AUTH_ENABLED` defaults to `false`, so a deployment without any env vars works. While off: `getCurrentUser()` always returns null, the account button, account tab and account footer links are hidden, `/auth` shows a "temporarily disabled" notice (protected routes still redirect there), and every auth server action refuses. The database, argon2 and SMS modules are only loaded behind the flag: Vercel's file system is read-only, and opening the SQLite file at import time would crash every page. To turn it back on: `AUTH_ENABLED=true` + `SESSION_SECRET`, then rebuild. On Vercel it also needs a hosted libSQL database (e.g. Turso) because the SQLite file can't be written there.

## 2026-12-24 — Categories are flat (owner decision, overrides brief §8 and its category → subcategory paths)
No subcategories. `Category.parentId`, the category tree and the desktop mega-menu are gone; the desktop header lists all categories in one row. The 8 former top-level categories stay. Breadcrumbs are Home › Categories › Category › Product. The mock catalog has 12 products per category with neutral placeholder images (`public/mocks/products/placeholder-*.webp`, no IKEA photos).

## 2026-12-24 — Phone page was wider than the screen
The `sr-only` status text in the product card's + button is absolutely positioned and the horizontal rows weren't positioned, so it escaped their clipping and stretched the document to 1356 px on a 375 px phone; in RTL that pushed the content off screen. Rows and cards are now `relative`.

## 2026-12-24 — Horizontal rows: mouse dragging
Rows had no way to scroll with a mouse below 768 px (arrows were hidden there). Arrows now show for any fine pointer when the row overflows, and a mouse can drag the row (`use-drag-scroll.ts`); touch stays native. Home rows show two cards plus a peek of the third on phones (`42vw`).

The "previous" (right) arrow never worked at first: it had a constant `disabled` prop that a scroll listener removed from the DOM only, and React drops clicks on a button whose *props* say disabled. The arrows now live in `scroll-controls.tsx`, which reads the row's edges with `useSyncExternalStore` and re-renders only when an edge is reached. Don't toggle React-owned attributes by hand.

## 2026-12-24 — Product card minimum sizes
On phones the card is ~160 px wide, where the Figma proportions make the switch and + about 24 px tall. `max()` floors keep them 44 px tall and the price readable; from about 293 px wide the card follows the Figma proportions exactly.

## 2026-12-24 — No root `loading.tsx` (deviates from brief §6.3)
`app/loading.tsx` wrapped every page in a Suspense boundary, so even prerendered pages showed the loader for up to ~2.3 s (React batches the reveal) while the finished HTML sat hidden. Removed. Pages that wait for request data use their own `<Suspense fallback={<Loader … />}>` (as `/auth` and `/account` do). Unknown category slugs still answer HTTP 200 with the not-found UI and `noindex`, because the prerendered shell is sent first; the strict alternative (`ensureStatic = "navigation"`) can't be combined with the session read in the layout.

## 2026-12-24 — The card's + opens into a quantity stepper (Figma node `286:139`)
Pressing + adds one, slides the + to the right and a − to the left, and the number rises between them (300 ms ease-out, `translate`/`opacity` only; the Figma node has no prototype timing). − at 1 removes the product and closes the stepper. Open/closed is derived from the cart, so it survives reloads and every card of the same product stays in sync. Replaces the old check-mark feedback. The glyphs are 24 of 400 design units with a 1 px line, as drawn. On phones the price tab and stepper are 88 px wide instead of 72 (`--tab-w` on the card) so each half is a 44 px touch target (a little less at 320 px). The tap area reaches under the number, but press and focus effects stay on the visible − / + square (owner request).

## 2026-12-24 — Home page, header and cards from the Figma "Home" frame (owner request)
Source: Figma `VB67tiRNQf2j5Rn861ytNR`, frame `5:2` (1728 px wide); small card with action: node `348:433`. Supersedes the parts of the 2026-12-21 card entry that differ.
- **Header:** 60 px, `#101114` at 25% + 12 px blur, centered logo. The design has only the logo; the menu, search and cart buttons were added at the sides because desktop would otherwise have no way to reach categories or the cart. The utility bar, inline search field and category row are gone; the category drawer now works at every size. Once the page scrolls the bar goes to 86% so the white logo stays readable over the light section.
- **Pattern near zero (owner):** `--pattern-faint` 1.8% white, `--pattern-lit` 5%, `--torch-glow` 1.5% (were 7 / 42 / 6). **2026-12-25 (owner):** the torch must be easier to see on hover, so `--pattern-lit` is 22% (the pattern's own grey `#454749` on `#101114`) and `--torch-glow` 5%; Without hover the **whole drawing** shows, letters included, at 2% (owner, after trying 1.8%, 0 and 5%): icons `--pattern-faint` 2% white, letters `--pattern-letters-faint` `#0c0d0f` (owner's colour, with and without hover). Placed as in Figma: one copy, 1730×730, centered, 40 px from the top; never tiled.
- **Cards, three frames:** dark with light (gradient, `glass-border`, 2 px top corners, 8 px gap, photo `cover`); dark without light (same gradient, `#767778` border, 2 px on all corners, 3 px gap, white photo area, `contain`); light (`#c8cbd4`, 4 px corners, 1 px gap, 3 px photo corners, white, `contain`). `rounded-sm` is 6 px in this project, so the 4 px corners are written out.
- **Light switch only on `Product.hasLight`** (owner). It starts **on**, as drawn in the frame; other products have no switch and no dimming. The importer (Phase 6) must set `hasLight`.
- **Light home cards keep the price and −/+** although the frame doesn't draw them there (owner: "the plus and minus buttons will be the same as now"). `.theme-light` flattens the glass colours so the controls look the same on a light page.
- **Not in the design, removed from home:** intro box and category tiles (tiles remain on `/categories`). The `h1` is the "هوم شاپ" heading plus screen-reader text for SEO.
- **Not in the design, chosen here:** the phone layout, the footer (unchanged) and the row arrows. ~~Other pages stay dark.~~ Other pages are light since 2026-12-25 (last section).
- **Brand:** the design's logo and heading say "HOME SHOP / هوم شاپ", so `SITE_CONFIG.name` / `nameLatin` use it instead of the placeholder.
- Mock photos of normal products are now drawings on white (`cutout-*.webp`), like the product photos the design expects.

## 2026-12-25 — Footer and scroll arrows removed; popular row matches the others (owner request)
- **No footer.** `site-footer.tsx` is deleted (last version in commit `d762898`). It carried the "not the official IKEA store" note, the address/phone placeholders and the trust-badge slots, so those have no place on the site now; see open-questions.md.
- **No scroll arrows** on rows. Category rows still scroll by swipe, mouse drag, trackpad / Shift+wheel and the keyboard. This supersedes the arrow parts of the 2026-12-24 entry.
- **Popular row:** same card size as every other row (the large 400 px Figma card is no longer used on the home page). It scrolls like the other rows and ~~shows whole cards only (4, 3 on small tablets, 2 on phones)~~ (superseded 2026-12-27: the last card is cut off at 80%). "Only cards that fully fit" means no half-visible cards, **not** a fixed row: the owner rejected a non-scrolling version. `ProductCard size="small"` gives the dark card the small frame's price, button and chip sizes.
- ~~**Rows show whole cards only:**~~ (superseded 2026-12-27) widths come from `--row-cols` in `src/app/page.tsx`; below `lg` the gap is 1 px more than the side inset (17 and 16 px) so no sliver of the next card shows; when they were equal, rounding let 0.02 px of it in at some widths.

## 2026-12-25 — Photo gap is 2 px (owner request)
On the dark cards the gap between the photo and the border is a fixed 2 px at every size (Figma had 8 px with light, 3 px without, scaled with the card). The light home cards have no gap: their photo touches the 1 px frame, as in Figma.

## 2026-12-25 — Header colour follows the area behind it (owner request)
- Over dark areas (home hero and every all-dark page): `#101114` at 25%, light logo and icons. Over light areas: `#f0f2f2` (`#feffff` since 2026-12-29), also at 25% (owner, later the same day; it was solid first), dark logo and icons. This replaces the 86% bar after scrolling.
- A light section contains `<HeaderLightArea />`; while it is behind the middle of the header, the header gets `data-theme="light"`, which uses the same tokens as `.theme-light`. The attribute is removed when the page is left or hidden (Activity).
- `public/brand/logo-dark.svg` was made from the Figma logo: HOME `#101114`, SHOP `#4a6f90` (a darker shade of its light blue). The design has no dark logo.
- `--header-halo` is a shadow in the bar's own colour around the logo and icons (dark on dark areas, light on light ones). It is invisible on a plain background and keeps them readable while photos of the opposite tone pass under the 25% bar.

## 2026-12-25 — New background pattern drawing (owner)
- The owner replaced the pattern: the same small icons plus three rows of "HOME SHOP" letters. `docs/assets/background-pattern.svg` is the original; `npm run svg:optimize` (`scripts/optimize-pattern.mjs`) splits it by colour into `public/patterns/background-pattern.svg` (light shapes: icons) `background-pattern-letters.svg` (dark shapes: letters) and `background-pattern-letters-edge.svg` (outline of the letters, for the shine). Change the original, then run the command; never edit the public copies.
- The torch shows the letters dark (`--pattern-letters`, `#0c0d0f`; the drawing file itself has `#050506`) on top of the lit icons (`--pattern-lit`), over the glow (owner request). Hovered letters stay dark with a little shine (owner): a `#383c40` stroke (`--pattern-letters-stroke`, owner's colour, hover only) and a faint streak inside (`--pattern-letters-shine`). A broad highlight was tried and washed the letters out. The files are masks: colours in the drawing only decide which layer a shape goes to; the visible colours are the tokens.

## 2026-12-25 — Sliding shine on touch screens (owner request)
- Phones and tablets have no hover, so a tilted, blurry beam of light crosses the background from left to right (physical, also in RTL) and lights the icons and the letter strokes with the same tokens as the torch. `--sweep-duration` 7 s: it crosses in the first half and waits for the rest. `--sweep-glow` is its brightness. A thin bright core line was tried and rejected by the owner (sharp, too white).
- CSS only (`.torch-sweep` in `globals.css`), shown for `(hover: none)` or `(pointer: coarse)`, off with `prefers-reduced-motion`. The window moves and the scene inside moves the other way, so only transforms animate and the drawing stays in place.

## 2026-12-25 — Widths and heights in px (owner request)
- The designer works in px, so every fixed width and height in `src` is a px value now (91 places in 34 files, shadcn components included): `w-44` became `w-[176px]`, `max-w-7xl` became `max-w-[1280px]`, and rem inside `max()`/`calc()`, `--tab-w`, `--tab-h` and `--bottom-nav-height` became px. Nothing changed on screen: 19,271 elements on 42 page/width combinations measured the same before and after.
- Flexible sizes stay: `full`, `auto`, `fit`, fractions, `%`, `vw`/`dvh`, `cqw` and `em`. Spacing (padding, gap, margin) and breakpoints were not part of the request and still use Tailwind's scale or rem.
- **Text sizes and corner radii too (owner, same day):** 116 more places in 37 files. `text-sm` also sets a line height, so it became `text-[14px]/[20px]`; `rounded-lg` became `rounded-[10px]`; `leading-7` became `leading-[28px]`. Compared again before and after (13,765 elements on 30 page/width combinations, with font size, line height and radius): no difference. Text in px no longer follows the browser's default text size setting; page zoom still works.
- `--radius` is `10px`. The radius tokens stay only for shadcn components added later; changing them no longer changes existing corners.
- Tailwind treats `w-[176px]` and `w-44` as equal, so the Tailwind CSS extension for VS Code suggests the short name (`suggestCanonicalClasses`). Don't apply that suggestion to widths and heights.

## 2026-12-25 — Every page except the home page is light (owner request)
- Background `#f0f2f2` (`#feffff` since 2026-12-29), the same as the light part of the home page: categories, category lists, login, account, 404 and the error page. No pattern, torch or shine there. Future pages (products, search, cart) follow the same rule.
- `<LightPage>` (`src/components/layout/light-page.tsx`) wraps the page. CSS `:has()` finds it, so the header has the dark logo from the first paint. React keeps visited pages in the DOM with an inline `display: none`; the selector skips those.
- Chosen here, not by the owner: white tiles and cards (`--card`), category lists use the light product card of the home rows, small grey text is `#5a6164` (the home page's `#7c8791` has too little contrast for small text), red `#c4271c` for errors, the browser bar colour follows the page (`viewport` in the root layout and `page.tsx`).
- ~~Menus, the cart popover and~~ The phone bottom bar stays dark, as over the light part of the home page. The menus follow the header since 2026-12-31.

## 2026-12-25 — Real IKEA products in the mock data (owner request)
- 32 products from IKEA UAE, 4 per category, with 118 photos (3 or 4 each) in `public/mocks/products/ikea/` (WebP, 5.9 MB, at most 900 px wide, up to 1119 px tall). They replace the earlier "no IKEA photos" rule. They come first in `src/mocks/products.json`, interleaved by category, so the popular row and the first four cards of every home row are real. The 96 sample products stay after them, so rows scroll and Phase 3 has enough data for paging and filters.
- **Specs** come from the product pages' embedded data, matched by article number (pages also embed other products, once even with Dutch specs). New on `Product`: `color`, `care`, `notes` (what is included, limits, what is sold separately), `packages` (box sizes and weight); `materials` now have a part; `dimensions` are a number plus a unit, so they can be filtered and shown with Persian digits; `source.price` keeps the AED price.
- **Texts are our own**, written from the facts, in Persian and English. IKEA's descriptions are not copied. IKEA's 10-year guarantee is left out on purpose: the store has to decide what it promises.
- **Toman prices are samples:** AED price × 40,000, no markup. That rate is a round number chosen here, not the market rate. Stock and "low stock" are samples too; every price can be recomputed from `source.price`.
- Lamps start with a photo of the lamp in a room, because their card fills the frame and has the light switch. Other products start with the photo on white.
- `variants` is still empty: each colour or size at IKEA is a separate article with its own price and photos.
- Collected politely: sitemap, a few category pages and the chosen product pages, all allowed by `robots.txt`.

## 2026-12-25 — Product card details (owner request)
- **Square corner at the light switch:** on cards with a switch, the bottom corner it hangs from has no radius (frame and photo). The other corners keep theirs.
- **Photo spacing depends on the photo, not on the product type:** `ImageAsset.background` (`white`, `studio` = plain light backdrop, `scene`). Photos on pure white stay 12 px away from the card's border and are shown whole; all others fill the card (`cover`). It was measured from the photo's edges: `white` when over 90% of the edge pixels are 250 or brighter, `studio` when their average is above 235. EKTORP, HEMNES chest, BILLY and NATTJASMIN have a light grey backdrop, so they fill the card. The importer (Phase 6) must set this field.
- **Price text is flat** (no text shadow) and set in **Daal** (`font-price`, `--font-price` in `globals.css`): Regular for the number, ExtraLight for "هزار تومان", as in Figma. Daal is a paid font (Fontha, 3 weights) and its files are not in the project, so the price shows in Vazirmatn until the owner supplies them. Then: load the files with `next/font/local` in `layout.tsx` and point `--font-price` to it.
- **The price box keeps its grey** (owner): white text on it has a contrast of about 2:1 over white photos; a darker box was offered and declined. Don't change it without asking.

## 2026-12-25 — Product card rebuilt from Figma `2006:51` (owner request)
Source: file `VB67tiRNQf2j5Rn861ytNR`, node `2006:51` (400 px card). It replaces the looks in the 2026-12-21 and 2026-12-24 card entries and the "Photo gap is 2 px" entry.
- **One card everywhere:** the `tone` and `size` props are gone. Dark and light pages use the same frame; only the stepper's grey still comes from `.theme-light`.
- **Frame:** flat, solid 2 px `--product-frame` (`#c8cbd4`), 2 px corners, square where the light switch hangs. The owner disliked the old shiny gradient rim; removing the frame altogether was a wrong reading of that and was rejected.
- **IKEA label:** a plate in the frame colour with a see-through oval (`ikea-label.svg`). Over a scene the oval gets the design's dark glass. Over a white or light backdrop it gets none, otherwise the letters disappear (not in the design, chosen here).
- **Switch box:** frame colour at 78%, no line. **Price box:** grey glass over the stepper's gradient, with the design's 0.6 px line; the stepper has the same line. Both start 15 px from the card's edge.
- **Sizes** are the design's px values from 292 px card width up (tabs 60 px tall, price 140 px wide, label 60 × 24) and shrink on narrower cards, with 44 px controls on phones.
- The design shows no + under the price; it stays as it was (owner, 2026-12-24: "the plus and minus buttons will be the same as now").
- Compared at 400 px with the same photo: every box is on the same pixels as in Figma.

## 2026-12-25 — Real lamp switch sound (owner request)
- Every press of a card's light switch plays a real recording of an antique desk lamp's metal switch: one click for on, a slightly deeper one for off. Mouse, touch and keyboard all play it. The owner rejected two sounds made by code (a knock, then a synthetic click) and asked for "an actual physical classic sound"; don't go back to generated sounds.
- Source: freesound.org 139961, "Switch.Lamp.Metallic.Antique.wav" by jessepash, licence CC0 (free for commercial use, no credit needed). The clicks at 0.15 s and 8.84 s were cut to 0.18 s and faded out. The owner found the raw recording too glassy, so a gentle low-pass filter (2200 Hz, 12 dB per octave) takes out the metal ringing (63 to 70% of the sound was above 4 kHz, now about 5%), and the volume is 0.45 of full scale: `public/sounds/light-on.wav` and `light-off.wav`, 17 kB each.
- `switch-sound.ts` downloads both with low priority once a card with a switch is on the page. The browser's audio output takes about 0.1 s to open the first time, so that starts when the press begins (`pointerdown`), not when it ends. It plays only from a press, as browsers require. An iPhone in silent mode stays silent. The + and − buttons have no sound.

## 2026-12-27 — Rows run edge to edge with a cut-off card; no scrollbar (owner request)
- **Why:** with whole cards only, people could not tell that a row scrolls. The owner's designer asked for full-width rows with a card that is 80% in view. This replaces the "whole cards only" rule of 2026-12-25.
- **Layout:** `--row-cards` whole cards plus 80% of the next one, cut off by the screen's edge: 1 on phones, 2 from 640 px, 3 from 768 px, 4 from 1280 px, 5 from 2000 px, 6 from 2560 px. The first card starts 16 px from the edge on phones and tablets, and 36 px from 1024 px up, under the header's menu icon. The gap is still Figma's (56 px at 1728 px) and cards are 306 px there (292 px in Figma).
- The gap must stay at least 1 px larger than the start inset, otherwise a sliver of the previous card shows after scrolling.
- At the end of a row the last card is whole and the cut-off card is on the other side. A mouse drag stops there instead of bouncing back to a card that is cut off (`use-drag-scroll.ts`), and a card reached with the keyboard is scrolled fully into view (`revealItem`).
- The price box sits on the side of the card that is cut off, so on phones that card's price is partly hidden until it is scrolled in.
- **No scrollbar anywhere** (page, menu, lists): one rule on `*` in `globals.css`. Everything still scrolls by wheel, touch, trackpad and keyboard.

## 2026-12-29 — Light background is `#feffff` (owner request)
- It was `#f0f2f2`. It applies to the light part of the home page and to every `LightPage`. `--background-light` in `globals.css` is the source; the light header tint and halo, the text on dark buttons (`--primary-foreground`) and `themeColor` in `layout.tsx` repeat the value, so change them together.
- White cards (`--card`, `#ffffff`) no longer stand out by colour: category tiles are set apart only by their thin outline, and the "no products" box on a category page has no visible edge.

## 2026-12-29 — Light lists from Figma `2012:51` (owner request)
Source: file `VB67tiRNQf2j5Rn861ytNR`, frame `2012:51`, card `2012:144`. Replaces "one card everywhere" (2026-12-25) and, for the category rows, "edge to edge with a cut-off card" (2026-12-27).
- **Not full width from 1024 px up:** 196 px side margins at 1728 px (11.34%), whole cards only (3 from 1024 px, 4 from 1280 px, 5 from 2000 px, 6 from 2560 px). The rows still scroll. The owner may ask for full width again after talking to the designer: use `ROW` instead of `LIGHT_ROW` in `src/app/page.tsx`. The dark popular row is unchanged.
- **Below 1024 px** (chosen here, the design has no phone version) the rows keep running edge to edge with the last card cut off.
- **Card on light** (home and category pages, tokens in `.theme-light`): 1 px frame, 4 px corners, white oval in the IKEA label, price in `#0e0f10` on grey glass, + button `#0e0f10` at 93% with a white icon, both 12 px from the card's edge.
- **Over room photos the price glass is nearly solid** in the grey it has over white (`--glass-price-scene`; chosen here): dark text was unreadable on dark photos and with the lamp off.
- **No divider lines** (owner, 2026-12-31): the design has full-width `#d9d9d9` lines above, between and below the rows; the owner had all of them removed. The spacing is unchanged. `--divider` is still used on other pages.
- Not taken over from the frame: its `#f6f6f6` background (the owner set `#feffff` the same day) and its solid header.

## 2026-12-29 — Product page from Figma `490:300` (owner request)
**The layout was replaced on 2026-12-31 (next entry).** The measurements of the frame are kept here.
Source: file `WnsdYQtVSwa1JeKX881L6W`, frame `490:300` (1728 px). The connected Figma account has no access to this file, so sizes and colours were measured from the public view at 100%; font sizes and text colours are estimates.
- **From the design:** 160 px side margins (9.26%), 400 px photo with a 3 px `#d0d0d0` frame and the IKEA label, 40 px gap, 368 px column with name, subtitle, price in full Toman, 72 px colour boxes, 52 px black + button with the stock strip under it, divider 60 px below. The + is `CartStepper`, so it opens into − number +.
- **The frame is empty below the divider and on the left.** The left stays empty. Below it, chosen here: description and notes, specs in groups that open and close (`<details>`, no JavaScript), and a "محصولات مشابه" row (same category, `LIGHT_ROW`, now in `components/common/product-rows.ts`).
- **Colour boxes** show `Product.variants`; each colour has its own photos, price, stock and cart line. Products without variants show their photos in the same boxes instead. Only the sample sofa `prod-furniture-01` has variants (drawings recoloured for this).
- **Also not in the design:** breadcrumbs (brief) in the space above the photo, the lamp switch under the photo of lamps, the phone layout (bars under the photo show which photo is on screen), and the "low stock" and "out of stock" strips.
- Subtitle = colour and first dimension (`productSubtitle`, removed 2026-12-31).

## 2026-12-31 — Product page redesigned (owner request)
The owner asked for a better page in the current style. A first version had a photo as large as the window allowed (760 px at 1728 px) and a magnifier. **The owner rejected both: photo far too large, content filling the page.** The designer's version may still change this one.
- **IKEA's sizes were measured and not used:** on a 1728 px window their photo is 795 px and their content 1617 px wide. Taken from them: small, calm type, thumbnails, and drawers beside a room photo.
- **Contained width:** at most 1232 px, the same edges as the category pages. Overview, specs and similar products all share them.
- **Three columns from 1280 px:** photo 460 px with thumbnails under it; name, heart, colour, description, three main sizes and "پیش از خرید بدانید"; and a 312 px purchase box with price, button, stock, packages with total weight, and article number. Two columns from 768 px, one on phones, where the purchase box comes right after the name and colours.
- **Heart** (`FavoriteButton`) beside the name. It saves to `guestWishlist` in the browser. No page lists favourites yet, and the cards have no heart (their design is the owner's).
- **Drawers** (`Disclosure`) slide open and closed in 300 ms. This animates `grid-template-rows`, a deliberate exception to "only transform and opacity"; it is off with reduced motion. General specs and sizes start open.
- **Button with words:** `CartStepper` takes a `label` and then says "n عدد در سبد" once opened. Cards pass no label and look the same as before.
- **The + stops at the stock** (`max`), on the cards too. Before, one could add 3 of a product with 2 left. The server must still check this at checkout (Phase 4).
- **Below 1024 px** a bar with the price and the button (`BuyBar`) shows while less than half of the main button is on screen; on phones it sits above the bottom navigation.
- **Left out:** delivery, returns and guarantee text (no rules from the owner yet).

## 2026-12-31 — Search and filters (owner approved the work; no Figma design)
- **Search text** (`src/lib/catalog/search.ts`) is brought to one spelling first: Arabic ي/ك, آ/ا, digits, capitals, accents (POÄNG = poang), half spaces, joined or separate words, plural endings. Every word must match. Order: name and article number, type, colour, category, material. "ایکیا", "خرید" and "قیمت" are ignored, because they fit every product.
- **Suggestions**: 2 categories and 5 products, 200 ms after typing stops, from `GET /api/search/suggestions`. In a panel from the header button (with the category links while the field is empty) and under the field of `/search`. Arrow keys, Enter and Escape work.
- **The panel and the suggestions have the header's tone** (owner, 2026-12-31): dark over the dark part of the home page, light over its light part and on every light page. CSS only: `data-header-tone` in `globals.css` reads the same signals as the header. The filter and sort menus and the phone filter sheet use it too, so they are light (owner, same day), and so do the account menu, the cart pop-up and the category menu (owner, same day). Only the phone bottom bar stays dark.
- **`/search` is `noindex`**. The parameter is `q`, as announced in the JSON-LD.
- **Filter groups are ours, not IKEA's** (`src/lib/catalog/facets.ts`): IKEA's many colour and material names are mapped to 14 colours and 7 materials through the English text; small parts (clips, cords, linings) don't count as material; size is the longest outer side. A new name that fits no group is left out of that filter: a test checks that all 32 real products have a group.
- **Choices live in the URL** (`src/lib/catalog/search-params.ts`) and work at once; each choice shows how many products it would leave.
- **Page numbers, not infinite scroll** (24 per page; brief allows both): works without JavaScript and Back returns to the same place.
- **The plain category list stays in the prerendered HTML** and is sent once; chosen results take its place (`CategoryListing`). All variants, also `?page=2`, keep the plain page as canonical. When a category passes 24 products, page 2 and up need their own canonical (brief §13.1).
- **Not built:** sorting by popularity (no data).

## 2026-12-31 — Favourites page (owner approved the work; no Figma design)
- **Public page `/favorites`**, not the brief's `/account/wishlist`: that address needs login, which is off. `noindex` and disallowed in robots. Phase 5 can show the same `FavoritesList` in the account (server list, merge on login).
- **The browser has only the ids**, so `GET /api/products?ids=` returns the products (24 per request; only what a card shows, `toCardProduct`). Newest first, "show more" after 24.
- **Taking one out is instant, with an undo for 8 seconds** (`Snackbar`) that puts it back in its old place. The keyboard focus goes to the next heart.
- **Saved products that left the shop** are counted in a line and removed only when the visitor asks.
- **Links:** heart with a count in the header from `md` up; on phones an item in the bottom bar. With login on, the bar has no room for it (five items), and the account page links to it.
- **The product cards are unchanged**: the heart lies on top of them, only on this page (`renderOverlay` of `ProductGrid`).

## 2026-12-31 — Category intro texts (approved by the owner)
One short text per category (150 to 205 characters) under the title, naming the category, Ikea and Shiraz once in a natural sentence. Every product named is in that category. They make no promises about delivery, guarantee or stock. If a named series leaves the shop, change the text too (until Phase 6 puts the texts in the admin).

## 2026-12-31 — VS Code must not read `.next` ("unexpected Turbopack error")
- **Cause:** the VS Code extension Auto Import (`nucllear.vscode-extension-auto-import`) opens every changed `.js` file in the project, also the ones Next generates. Windows refuses to replace an open file, so Next logs `EPERM … rename` and Turbopack stops with `failed to write to … Access is denied. (os error 5)`; the page then stays on a 500 until the dev server restarts.
- **Fix:** `.vscode/settings.json` turns off file watching for the generated folders in `.next` (not `.next/**/types`, TypeScript needs those) and limits the extension to `src/`. Keep both when editing that file.
- **If it returns:** the details are in `%LOCALAPPDATA%\Temp\next-panic-*.log` and `.next/dev/logs/next-development.log`. Look for a program that has files in `.next` open (editor extension, antivirus, sync tool) before changing code.

## 2026-12-31 — Cart page (owner approved the work; no Figma design)
- **The browser stores only product, variant and number.** Everything else comes from `GET /api/cart/products?ids=`, so the cart always shows today's prices and stock. They are loaded again each time the page or the pop-up is shown (`useProducts`, now shared with the favourites); the known ones stay visible meanwhile. The server must still check prices and stock at checkout.
- **Nothing in the cart changes by itself.** Sold out: stays in the list, isn't counted in the total. More than the stock: a notice with a button that sets the highest possible number. No longer in the shop: a line above the list, removed when the visitor asks.
- **Removing** (button, or minus at 1) is instant with an undo for 8 seconds in the old place, like the favourites. Newest first, on the page and in the pop-up.
- **The stepper is the cards' `CartStepper`** in a light, outlined look, so the black "continue" button is the only heavy element.
- **"ادامه فرآیند خرید" is disabled** with the line "ثبت سفارش آنلاین هنوز فعال نیست.", because checkout doesn't exist. Shipping says "در مرحله بعد محاسبه می‌شود", and the total says that it is without shipping.
- **The pop-up stays dark** (owner rule), shows three products and "و n کالای دیگر", and is only in the header from `md` up; phones have the bottom bar.
- **`orderLimit()`** (stock and `maxPerOrder`) replaces the plain stock on the cards and the product page too, so they never allow more than the cart does.

## 2026-12-31 — Switch sound tests follow the owner's recordings
The files in `public/sounds/` were replaced by the owner in `86f54d4`: stereo, 48 kHz, 0.18 to 0.21 s, 35 and 39 kB, peak 0.52 to 0.57 of full scale, click at about 22 ms. The tests check what matters for any recording: short, small, a click within 30 ms at a modest volume, silence at the end.

## 2026-12-31 — Checkout with a test payment (owner request; no Figma design)
- **The owner doesn't want to wait for a gateway**: `PaymentProvider` has one implementation, `mock`. It takes the same way as a real one (leave the site, come back to the callback, ask the provider), so only that file changes later. Its result is a signed link, tracking codes start with `TEST-`, and the payment, result and test pages say that no money moves.
- **Login is required** (brief), so checkout follows `AUTH_ENABLED`. With login off nothing changed for visitors, and no database is opened.
- **The server decides**: it reads the cart, prices, stock, address and shipping again. When its total differs from what the customer saw, nothing is ordered and the page shows the new numbers.
- **The cart is emptied by the payment, not by the order.** After a refused payment the order waits as `pending_payment` and can be paid again while its prices and stock still hold. Sold out products stay in the cart.
- **A repeated or forged answer changes nothing**: the payment, the order and the cart change in one batch, and only from "started". The callback is outside `/checkout`, so a payment also arrives when the login has ended meanwhile.
- **Order numbers** start at 1001. Addresses of pages use a random id, and someone else's order is a 404.

## 2026-12-31 — Shipping is set by the admin (owner request)
- A **shipping method** has a name, a note (delivery time), an area (cities, provinces or all Iran), a price or "پس‌کرایه" (the customer pays the carrier; common for furniture to other cities), "free from" and on/off. The customer sees those that fit the address, cheapest first, and picks one.
- City names are compared in one spelling (ي/ی, spaces, "شهر شیراز"), because customers type them.
- **There are no default methods**, so no made-up prices. Without an active one nobody can order; the admin page says so.
- Not built: price by weight (only the 32 real products have weights).
- This is the first admin page (Phase 6 comes later); only `ADMIN_PHONE_NUMBERS` become admins.

## 2026-12-31 — Cart of an account
- The browser sends only the **changed lines** with their new number, so two browsers with one account don't overwrite each other. While the account's cart is loading, changes go to the guest cart, which is then added.
- Adding a guest cart never loses anything: quantities are added up to the stock, and a sold out product stays as one piece.
- **`db.batch` instead of `db.transaction`**: a test showed that two transactions at once block the whole server until they time out, because the local libSQL driver waits synchronously.
- Favourites stay in the browser after login too, until Phase 5 gives the account its own list. Before, they disappeared after logging in.

## 2026-12-31 — Demo mode on Vercel for the designer (owner request)
The owner's designer must see and try everything, also a purchase, through the Vercel link, before there is a gateway, SMS or a domain.
- **`DEMO_MODE` turns login on and shows the code on the page.** Printing it in the server log doesn't help a designer, and real SMS costs money and uses a pattern with another company's text. It is safe only because nothing there is real: the login and address pages say so, and the settings are refused (the build stops) together with real SMS or a real gateway, so it can't stay on by accident.
- **Sample shipping methods** are added to an empty shop, marked "(نمونه)". Outside the demo there are still none.
- **Search engines are kept out** by `robots.txt` while it is on.
- **The number of login codes per phone isn't limited** in the demo (the limit protects the SMS budget); the limit per IP address stays.
- **The database is Turso**, because it speaks the same language as the local file; Vercel's integration fills in `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`, which the app reads.
- **On this computer the code is also printed in the terminal** (console SMS provider, development only; owner request). Online it is never logged.
- **In development the tables are created when the database is first opened.** Next reloads `.env.local` in a running dev server but doesn't start it again, so login was on without tables: every login failed with "can't connect to the server".
- **On Vercel tables are created once, before the build**, not when a server starts: four servers started at once on an empty local database locked each other out, and the local driver doesn't recover from that. When the database can't be reached, the deployment stops and the old site stays online.
