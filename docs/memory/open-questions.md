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
- [ ] Hosted database for when login is switched back on: Vercel can't keep the SQLite file (e.g. Turso, which speaks libSQL).
- [ ] Hosting: production must sit behind a reverse proxy that sets `X-Forwarded-For` (used for per-IP rate limits).

## Backend & data
- [ ] External backend: when, and its API contract (repositories will be swapped).
- [ ] Payment gateway choice (Zarinpal, IDPay, bank gateway…).
- [ ] Shipping cost rules.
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

## Product page (Figma `490:300`, 2026-12-29)
- [ ] The page was redesigned on 2026-12-31 (see decisions.md): owner and designer to confirm the layout, or send the new design.
- [ ] Give the connected Figma account access to file `WnsdYQtVSwa1JeKX881L6W`, so exact font sizes and colours can be read.
- [x] Photo zoom: no magnifier (owner, 2026-12-31).
- [x] Guests find their favourites at `/favorites` (2026-12-31).
- [ ] The heart in the header (between search and cart) is not in the Figma header: designer to confirm.
- [ ] Delivery, assembly and returns: short texts for next to the button (shipping cost and area are asked above).
