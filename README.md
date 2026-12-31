<div align="center">

# هوم شاپ · Home Shop

**An online home-goods store for Shiraz, Iran, with a catalog sourced from IKEA UAE.**
Persian (fa-IR) and right-to-left UI · Prices in Toman · SMS one-time-code login

خرید آنلاین محصولات ایکیا در شیراز

![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/status-Phase_2_of_7-orange)

</div>

> [!NOTE]
> The brand name, logo and store details are placeholders until they are confirmed.
> This is an independent store and **not** an official IKEA store. "IKEA" is used only to describe the products.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Architecture notes](#architecture-notes)
- [Roadmap](#roadmap)
- [Documentation](#documentation)

## Features

**Available now (Phases 1–2, Phase 3 in progress)**

- 🔐 **Login & sign-up (switched off for now with `AUTH_ENABLED`, so the site can be tested without SMS or a database):** one `/auth` page for both. Enter a mobile number (Persian or English digits), receive a 6-digit SMS code (IPPanel), and create a 6-digit PIN for later logins. The PIN is the fallback when an SMS doesn't arrive, and "forgot PIN" resets it with a fresh code. Codes are hashed, expire after 2 minutes and allow 5 attempts. Sends, verifications and PIN attempts are rate-limited, and PIN login locks after 5 failures. Sessions are signed httpOnly cookies backed by the database. `/account`, `/checkout` and `/admin` are protected in `proxy.ts` and again on the server.
- 🛋️ **Catalog (sample data):** a page for all categories and a product grid for each one. Categories are flat, with no subcategories.
- 🧭 **App shell:** a sticky header that condenses on scroll, a category row on desktop and a drawer on mobile, a search box, a cart badge with a mini-cart preview, a bottom navigation bar on mobile, and a footer.
- 🔦 **Torch-reveal background:** a faint pattern that lights up around the cursor. It uses CSS masks and never triggers React re-renders, and it turns off on touch devices and with reduced motion.
- ↔️ **`HorizontalList`:** generic rows that work in server-rendered pages. Swipe on touch, drag or use the arrows with a mouse. Arrows scroll the right way in RTL, items are keyboard accessible, and rows longer than 30 items are virtualized.
- ⏳ **Loader:** a Lottie animation that loads on demand, with a CSS spinner of the same size until it's ready. The animation file and its runtime are served from this site.
- 🔎 **SEO base:** a page metadata helper, structured data (Organization, WebSite with search, LocalBusiness, BreadcrumbList, Product), `robots.txt`, a sitemap, and a custom 404 page.
- 🗃️ **State:** one Zustand store split into auth, cart, wishlist and UI slices. The guest cart and favorites are saved in the browser.
- 🌐 **Persian throughout:** right-to-left layout, Persian digits on display, and inputs that accept both Persian and English digits.

**Planned:** the catalog with filters and search, cart and checkout, user account, an admin panel with an IKEA link importer that translates to Persian, and discount codes. See the [roadmap](#roadmap).

## Tech stack

| Area | Choice |
|---|---|
| Framework | [Next.js 16.5](https://nextjs.org) (App Router, Cache Components, Partial Prefetching, Turbopack) |
| Language | TypeScript (strict) |
| UI | React 19, [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) (Radix, RTL) |
| Animation | [Motion](https://motion.dev) (only where Tailwind isn't enough) · [dotLottie](https://lottiefiles.com) for loaders |
| State | [Zustand](https://zustand.docs.pmnd.rs) |
| Forms & validation | react-hook-form + [zod](https://zod.dev) |
| Long lists | [TanStack Virtual](https://tanstack.com/virtual) |
| Database (dev) | SQLite (libSQL) + Drizzle behind repository interfaces |
| SMS | IPPanel pattern SMS (console provider for development) |
| Font | [Vazirmatn](https://github.com/rastikerdar/vazirmatn) via `next/font` |
| Testing | [Vitest](https://vitest.dev) |

## Getting started

**Requirements:** Node.js 20.9+ and npm. The repository uses SHA-256 object IDs, so you need Git 2.29 or newer.

```bash
git clone https://github.com/AliSeraji/P-IKEA.git
cd P-IKEA
npm install
cp .env.example .env.local   # then fill in the values you need
npm run dev
```

Open <http://localhost:3000>.

The defaults are enough to run the site, because login is off. To work on login, set `AUTH_ENABLED=true` and `SESSION_SECRET` in `.env.local` (the command is in `.env.example`); the dev server picks them up without a restart. `SMS_PROVIDER=console` prints one-time codes to the server console, so no SMS account is needed. The SQLite database is then created in `data/` on first use.

**Vercel:** import the repository and deploy; no environment variables are needed while login is off. Set `NEXT_PUBLIC_SITE_URL` once there is a final domain. Login needs an online database there, because Vercel's file system is read-only: Storage → Create Database → Turso, connected to the project. Its tables are created before each build (`scripts/prepare-db.mjs`).

**Demo:** `DEMO_MODE=true` (with `SESSION_SECRET` and `ADMIN_PHONE_NUMBERS`) turns login and checkout on and shows the login code on screen, so the whole purchase can be tried without SMS or a payment gateway. Never use it with real customers.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm test` | Run the unit tests once (`npm run test:watch` to watch) |
| `npm run format` | Format with Prettier |
| `npm run db:generate` | Generate a SQL migration from `src/lib/db/schema.ts` (migrations apply automatically when the server starts) |
| `npm run db:migrate` | Apply migrations manually |
| `npm run db:studio` | Browse the development database |
| `npm run sms:check` | Read-only IPPanel check: lists your sender lines and the OTP pattern (never prints the key) |
| `npm run svg:optimize` | Re-optimize the background pattern into `public/patterns/` |
| `npm run lottie:wasm` | Copy the Lottie runtime into `public/animations/` (runs automatically on install, dev and build) |

## Environment variables

Copy `.env.example` to `.env.local`. **Never commit `.env.local`**; it is git-ignored.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical site URL, used for metadata, the sitemap and structured data |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | public | Optional Google Search Console token |
| `AUTH_ENABLED` | server | `true` turns login and sign-up on (default `false`). Rebuild after changing it |
| `SMS_PROVIDER` | server | `console` (development) or `ippanel` |
| `IPPANEL_API_KEY` | server, secret | Required when `SMS_PROVIDER=ippanel` |
| `IPPANEL_SENDER_NUMBER` | server | Required when `SMS_PROVIDER=ippanel` |
| `IPPANEL_PATTERN_CODE` | server | SMS template code |
| `SESSION_SECRET` | server, secret | Required when `AUTH_ENABLED=true`. At least 32 random characters, used to sign sessions and key OTP hashes |
| `ADMIN_PHONE_NUMBERS` | server | Comma-separated phone numbers that get the admin role |
| `DATABASE_URL` | server | SQLite file for development |
| `TRANSLATOR_PROVIDER`, `TRANSLATOR_API_KEY` | server | Translation for the IKEA importer |

Server variables are checked with zod when the server starts. A missing required value stops it with a clear message.

## Project structure

```
src/
  app/                 routes, layouts, loading/error/404 pages, robots.ts, sitemap.ts
  components/
    ui/                shadcn/ui primitives
    common/            shared components (HorizontalList, Loader, JsonLd, CategoryTile)
    layout/            header, footer, navigation, TorchBackground
  features/            feature modules (auth now; catalog, cart, checkout, admin per phase)
  hooks/               client hooks
  lib/                 config, env, formatting, SEO, auth (OTP, PIN, sessions, SMS), db (Drizzle schema), repositories, cart helpers
  mocks/               JSON fixtures that match the domain types
  store/               Zustand root store and slices
  types/               domain types (Product, Category, Variant, Price, …)
public/
  patterns/            optimized background pattern
  animations/          loader animation
docs/
  PROJECT_PROMPT.md    full project brief
  memory/              progress, decisions, open questions
```

## Architecture notes

- **Server-first:** pages and data fetching are Server Components. Client code is limited to the small interactive parts.
- **Caching:** data functions use `"use cache"` with `cacheLife`, the Cache Components replacement for `revalidate`.
- **Replaceable backend:** data goes through repository interfaces, so the planned external backend can replace the development SQLite layer without changing UI code.
- **Design tokens:** all colors are CSS variables in `src/app/globals.css`. The final design will be applied by changing tokens rather than rewriting pages.
- **Performance:** long lists are virtualized, heavy client code loads on demand, and scroll or pointer events never trigger React re-renders. Animations use only `transform`/`opacity`. The mobile Lighthouse performance target is 90 or more.

The reasoning behind each choice is in [`docs/memory/decisions.md`](docs/memory/decisions.md).

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation: setup, conventions, app shell, SEO base | ✅ Done |
| 2 | Login & sign-up with SMS OTP and a 6-digit PIN | ✅ Done |
| 3 | Catalog: home, categories, product lists, product details, search & filters | ⬜ Next |
| 4 | Cart & checkout, keeping the guest cart after login | ⬜ |
| 5 | User account: profile, orders, addresses, PIN, favorites | ⬜ |
| 6 | Admin panel and IKEA link importer with Persian translation | ⬜ |
| 7 | Discount codes | ⬜ |

## Documentation

- [`docs/PROJECT_PROMPT.md`](docs/PROJECT_PROMPT.md): the full brief and source of truth
- [`CLAUDE.md`](CLAUDE.md): conventions, commands and environment for contributors and coding agents
- [`docs/memory/progress.md`](docs/memory/progress.md): phase checklist
- [`docs/memory/decisions.md`](docs/memory/decisions.md): architectural decisions
- [`docs/memory/open-questions.md`](docs/memory/open-questions.md): items waiting on the owner
