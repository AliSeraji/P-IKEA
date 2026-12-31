# Open questions (waiting on the owner)

## Branding & domain
- [ ] Confirm the brand name "هوم شاپ" / "Home Shop" (taken from the Figma home page 2026-12-24; `SITE_CONFIG.name` in `src/lib/config.ts`).
- [ ] Favicon / app icons. (Logo: exported from Figma to `public/brand/logo.svg`.)
- [ ] Canonical domain (one HTTPS host; redirect `www`/non-`www`). Set `NEXT_PUBLIC_SITE_URL`.

## Design
- [ ] Final visual design (tokens in `src/app/globals.css`).
- [ ] Torch background token values — please confirm or adjust:
  - `--background: #101114` (confirmed by the owner)
  - `--pattern-faint: oklch(1 0 0 / 0.02)` (pattern without hover, owner value)
  - `--pattern-lit: oklch(1 0 0 / 0.22)` (pattern under the torch)
  - `--torch-glow: oklch(1 0 0 / 0.05)` (soft glow, `mix-blend-mode: screen`)
  - torch radius `170px`
  - Pattern is drawn once, placed as in the Figma home page, no tiling (confirmed by the owner); see decisions.md.
  - The SVG's own fill is `#454749`; should the pattern tone be that gray instead of white at low opacity?
- [ ] Lottie loader animation (`.lottie` or `.json`). Drop it in `public/animations/` and update `LOADER_ANIMATION_SRC` if the filename differs.
- [ ] The footer was removed (2026-12-25). Where should the "not the official IKEA store" note, contact details and trust badges go before launch?
- [ ] Trust badges (e.g. eNamad / Samandehi) — need the real badge codes after registration.
- [ ] **Daal font files** (woff2: Regular, ExtraLight; Black for the "محبوب" title if wanted) with a web licence, from https://www.fontha.com/fonts/daal/. Until then prices show in Vazirmatn.

## Store info (LocalBusiness JSON-LD)
- [ ] Store address in Shiraz, postal code.
- [ ] Phone number(s), email.
- [ ] Opening hours.
- [ ] Geo coordinates (lat/long).
- [ ] Area served (Shiraz only? Fars province? nationwide shipping?).
- [ ] Social links (Instagram, Telegram, …).

## SMS / auth
- [x] `IPPANEL_SENDER_NUMBER` provided (2026-12-18), set in `.env.local`. Owner runs the first real send by switching `SMS_PROVIDER=ippanel`.
- [ ] `IPPANEL_API_KEY` — put it in `.env.local` only (never in chat or git).
- [x] IPPanel response format confirmed from the Edge docs (see decisions.md).
- [x] Pattern placeholder: `%user_code%` (owner confirmed 2026-12-18) → `params.user_code`.
- [ ] Pattern text: `efa0jtbqficph9i` is a **shared** IPPanel pattern whose text advertises "ثبت شماره کاپنل / kpanel.ir/ktag", not the store. Consider creating our own OTP pattern with the store name (and later an `@domain #code` line for Android autofill), then update `IPPANEL_PATTERN_CODE` / `IPPANEL_OTP_PARAM`.
- [ ] Phone numbers to bootstrap as admins (`ADMIN_PHONE_NUMBERS` in `.env.local`).
- [x] Rate limits — owner chose stricter (2026-12-18): send 1/min + 3/hour per number, 30/hour per IP; PIN lock 30 min after 5 failures (`src/lib/auth/constants.ts`).
- [ ] Hosted database: Turso through Vercel's Storage page; the owner creates it (2026-12-31). The code is ready, but not tried against a real online database yet.
- [ ] Hosting: production must sit behind a reverse proxy that sets `X-Forwarded-For` (used for per-IP rate limits).

## Going live (do this when the payment gateway or the domain arrives; the owner asked to be reminded, 2026-12-31)
The Vercel link runs in `DEMO_MODE` for the owner's designer. Anyone can log in with any number there and "pay" for free.
- [ ] **Gateway:** write its `PaymentProvider` (`src/lib/checkout/payment/`), add its name to `PAYMENT_PROVIDER` in `env.ts`, set it on Vercel. Test a refused, a paid and a repeated answer.
- [ ] **Demo off:** `DEMO_MODE=false`, `AUTH_ENABLED=true` on Vercel (the app refuses demo mode with a real gateway or real SMS). This also lets Google in again (`robots.ts`).
- [ ] **Login codes by SMS:** `SMS_PROVIDER=ippanel` with key and sender, and an own OTP pattern (see SMS / auth).
- [ ] **A new, empty database**, or delete the test users, orders and sample shipping methods; a new `SESSION_SECRET`; the shop's real number in `ADMIN_PHONE_NUMBERS`.
- [ ] **Real shipping methods** in `/admin/shipping`; the sample ones have "(نمونه)" in their name.
- [ ] **Domain:** `NEXT_PUBLIC_SITE_URL`, then Google Search Console. Gateways need the final domain for their callback.
- [ ] **Prices:** dirham-to-toman rate and markup ("we will discuss later", owner 2026-12-31).
- [ ] **Before the first real order:** stock goes down with orders, the admin has an order list (Phase 6), the IKEA photos are cleared or replaced.

## Backend & data
- [ ] External backend: when, and its API contract (repositories will be swapped).
- [ ] Payment gateway: the owner's customer hasn't applied for one yet (2026-12-31), so checkout uses a test payment. **Don't open the site to real customers with it: everyone can "pay" for free.** Send the gateway's name and documents when there is one.
- [ ] Until then, should customers be able to pay on delivery (card reader or cash)?
- [x] Shipping cost rules: the admin sets them at `/admin/shipping` (owner, 2026-12-31). No methods are filled in: the shop's own areas and prices are needed.
- [ ] When does an unpaid order expire, and until when can a customer cancel?
- [ ] Translator provider for the importer (and API key).
- [ ] AED → Toman exchange rate and markup policy. The 32 IKEA products use a **sample** rate (1 AED = 40,000 Toman, no markup); send the real numbers and the prices are recomputed.
- [ ] Colours and sizes: which of the 32 products should offer choices? Each one is a separate IKEA article to fetch.
- [ ] Lamps come from the UAE, where sockets differ from Iran: check the plug, and whether the store adds an adapter.
- [ ] Discount-code business rules (brief §11.4).

## Legal / usage
- [ ] IKEA terms of use for product data and images. `robots.txt` allows reading the product pages, but the photos belong to IKEA: **get permission or use own photos before the site goes public** (118 IKEA photos are in `public/mocks/products/ikea/` since 2026-12-25). Importer will fetch politely (single URLs, rate-limited, cached).

## Outside the code (SEO)
- [ ] Register the domain in Google Search Console, submit `/sitemap.xml`, and send the verification token (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
- [ ] Create a Google Business Profile for the Shiraz store.
- [ ] Analytics: which tool, if any (will be loaded without hurting performance).

## Product card (Figma "light card", 2026-12-21)
- [ ] Sale price: the design has no slot for `compareAtAmount` (old price). How should a discount look?
- [ ] Low-stock / out-of-stock badge: not in the design (out of stock only disables the +).
- [ ] Favorite (heart) button: brief §10.2 wants it on product cards; not in the design. The favourites page shows it on top of the card (2026-12-31); should the other lists do that too?
- [x] Phone tap targets: solved with a 44 px minimum height (2026-12-24, see decisions.md).

## Search and filters (2026-12-31)
- [ ] The look has no Figma design (made in the current style, owner's choice): designer to confirm or send one.
- [ ] The 96 sample products have no colour, material or size, so these filters leave them out. Real products need this data.
- [ ] Sorting by popularity (brief §10.3) needs sales or view numbers, which don't exist yet.

## Cart (2026-12-31)
- [ ] The cart page and the pop-up have no Figma design (made in the current style): designer to confirm or send one.
- [ ] Is there a maximum number per order for some products? The field `maxPerOrder` works, but is empty for all products, so only the stock limits it.

## Product page (Figma `490:300`, 2026-12-29)
- [ ] The page was redesigned on 2026-12-31 (see decisions.md): owner and designer to confirm the layout, or send the new design.
- [ ] Give the connected Figma account access to file `WnsdYQtVSwa1JeKX881L6W`, so exact font sizes and colours can be read.
- [x] Photo zoom: no magnifier (owner, 2026-12-31).
- [x] Guests find their favourites at `/favorites` (2026-12-31).
- [ ] The heart in the header (between search and cart) is not in the Figma header: designer to confirm.
- [ ] Delivery, assembly and returns: short texts for next to the button (shipping cost and area are asked above).
