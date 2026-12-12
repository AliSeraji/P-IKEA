# Open questions (waiting on the owner)

## Branding & domain
- [ ] Final brand name (Persian + Latin). Placeholder: `SITE_CONFIG.name` in `src/lib/config.ts`.
- [ ] Logo files (SVG preferred) and favicon / app icons.
- [ ] Canonical domain (one HTTPS host; redirect `www`/non-`www`). Set `NEXT_PUBLIC_SITE_URL`.

## Design
- [ ] Final visual design (tokens in `src/app/globals.css`).
- [ ] Torch background token values — please confirm or adjust:
  - `--background: #454749`
  - `--pattern-faint: oklch(1 0 0 / 0.07)` (always-visible faint pattern)
  - `--pattern-lit: oklch(1 0 0 / 0.42)` (pattern under the torch)
  - `--torch-glow: oklch(1 0 0 / 0.06)` (soft glow, `mix-blend-mode: screen`)
  - torch radius `170px`
  - Pattern is tiled at native size (1728×730); see decisions.md.
- [ ] Lottie loader animation (`.lottie` or `.json`). Drop it in `public/animations/` and update `LOADER_ANIMATION_SRC` if the filename differs.
- [ ] Trust badges for the footer (e.g. eNamad / Samandehi) — need the real badge codes after registration.

## Store info (footer + LocalBusiness JSON-LD)
- [ ] Store address in Shiraz, postal code.
- [ ] Phone number(s), email.
- [ ] Opening hours.
- [ ] Geo coordinates (lat/long).
- [ ] Area served (Shiraz only? Fars province? nationwide shipping?).
- [ ] Social links (Instagram, Telegram, …).

## SMS / auth
- [ ] `IPPANEL_SENDER_NUMBER` (sender line). Until provided, `SMS_PROVIDER=console`.
- [ ] `IPPANEL_API_KEY` — put it in `.env.local` only (never in chat or git).

## Backend & data
- [ ] External backend: when, and its API contract (repositories will be swapped).
- [ ] Payment gateway choice (Zarinpal, IDPay, bank gateway…).
- [ ] Shipping cost rules.
- [ ] Translator provider for the importer (and API key).
- [ ] AED → Toman exchange rate and markup policy.
- [ ] Discount-code business rules (brief §11.4).

## Legal / usage
- [ ] IKEA terms of use and robots rules for importing product data and images; confirm we may reuse images and descriptions. Importer will fetch politely (single URLs, rate-limited, cached).

## Outside the code (SEO)
- [ ] Register the domain in Google Search Console, submit `/sitemap.xml`, and send the verification token (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
- [ ] Create a Google Business Profile for the Shiraz store.
- [ ] Analytics: which tool, if any (will be loaded without hurting performance).
