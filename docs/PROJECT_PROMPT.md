# Project Brief: Home-Goods Storefront (IKEA-sourced catalog, Persian UI, SMS login)

You are building a production-grade e-commerce web app. Read this entire brief before writing code. When a requirement is ambiguous, choose the option that best serves performance, clarity and reusability, record the decision in the memory files (§2), and list anything that needs my input in `open-questions.md`. Do not invent business values (prices, addresses, discount rules); use clearly marked placeholders instead.

---

## 1. Goal

A home-goods store (similar in scope to a home center) located in **Shiraz, Iran**, selling products whose data is imported from IKEA UAE (`https://www.ikea.com/ae/en`). Users browse categories, search and filter large product lists, add products to a cart, and check out. They log in / sign up with their mobile number via SMS one-time passcode (OTP), with a 6-digit personal PIN as a fallback. An admin panel manages products (including importing from IKEA links), orders and discount codes.

The audience is Iranian. The UI language is **Persian (fa-IR), right-to-left**. Prices are shown in **Toman**.

### Work order
Stop after each phase, summarize what was done, and update the memory files before continuing.

1. **Foundation** (§3–§5): project setup, conventions, app shell (navbar, footer, torch-reveal background, Lottie loader, generic horizontal list), SEO base (§13).
2. **Login & sign-up with SMS OTP** (§7). Top priority after the foundation.
3. **Catalog** (§8): home page, categories, product lists, product details, search & filter, on mock data.
4. **Cart & checkout** (§9), including keeping the guest cart after login.
5. **User account** (§10): profile, orders list and order details, addresses, PIN, favorites.
6. **Admin panel** (§11), including the IKEA importer with automatic Persian translation (§12).
7. **Discount codes** (§11.4). Rules will be finalized with me; build the data model and admin UI first.

---

## 2. Project documentation & memory

- Create `CLAUDE.md` at the repo root containing: stack, folder structure, conventions from this brief, commands (dev/build/lint/test), and required env vars.
- Create a `docs/memory/` folder with:
  - `progress.md`: checklist of phases/tasks with status (done / in progress / todo).
  - `decisions.md`: architectural decisions and why (one short dated entry each).
  - `open-questions.md`: everything waiting on me (design, backend, data, credentials, business rules).
- Read these files at the start of every session and update them at the end of every task.

---

## 3. Tech stack (mandatory)

| Concern | Choice |
|---|---|
| Framework | **Next.js (latest stable), App Router**, TypeScript (strict) |
| UI library | React (version bundled with Next.js) |
| Routing | Next.js file-based routing only (no react-router) |
| Rendering | **Server-Side Rendering by default**: Server Components for pages and data fetching; Client Components only where interactivity requires it (`"use client"` at the smallest possible boundary) |
| Styling | **Tailwind CSS** as the primary styling tool |
| Components | **shadcn/ui** (installed via the shadcn CLI, themed via Tailwind/CSS variable tokens) |
| Animation | **Motion** (`motion/react`, formerly Framer Motion), only for what Tailwind cannot do well: layout animations, shared-element transitions, gesture/spring physics, exit animations. Simple hover/fade/transition effects stay in Tailwind. |
| Loading animations | **Lottie** via `@lottiefiles/dotlottie-react` (supports `.lottie` and `.json`) (§6.3) |
| State | **Zustand** for client state (§4.1) |
| Forms & validation | react-hook-form + zod (schemas shared between client and server) |
| Database (dev) | SQLite via Prisma or Drizzle, behind repository interfaces (§5) |
| Long lists | Virtualization (`@tanstack/react-virtual`) for any list that can exceed ~50 items |
| Font | A Persian web font (e.g. Vazirmatn) via `next/font` |

---

## 4. Code conventions

### 4.1 Zustand structure (slices pattern)
- Each domain gets its own slice file typed with Zustand's `StateCreator`: `authSlice`, `cartSlice`, `wishlistSlice`, `uiSlice` (menus, drawers, modals), `catalogFilterSlice` if needed.
- One root store combines all slices with a single `create(...)` at the top:
  ```ts
  export const useAppStore = create<AppState>()(
    persist(
      (...a) => ({
        ...createAuthSlice(...a),
        ...createCartSlice(...a),
        ...createWishlistSlice(...a),
        ...createUiSlice(...a),
      }),
      { name: "app-store", partialize: (s) => ({ guestCart: s.guestCart, guestWishlist: s.guestWishlist }) }
    )
  )
  ```
  Only persist what must survive a reload (the guest cart and guest favorites). Handle hydration so server-rendered HTML and the first client render match (no hydration warnings).
- Components read state with **narrow selectors** (`useAppStore(s => s.x)`, or `useShallow` for several fields). Never subscribe to the whole store.
- Server data (products, categories) is fetched on the server and passed as props; do not copy it into Zustand.
- The store must be safe under SSR: no state shared between users on the server.

### 4.2 Components
- Component-based architecture. Build small, reusable, composable components and **reuse them**. Before creating a new component, check whether an existing one can be extended through props.
- Folder structure:
  ```
  src/
    app/                 # routes (App Router), layouts, loading/error pages, route handlers
    components/ui/       # shadcn primitives
    components/common/   # shared app components (ProductCard, PriceTag, HorizontalList, Loader, EmptyState…)
    components/layout/   # Navbar, Footer, TorchBackground, MobileNav
    features/<domain>/   # feature components, hooks, server actions (auth, catalog, cart, checkout, admin)
    store/               # zustand root store + slices
    lib/                 # utils, sms provider, translator, db repositories, seo helpers
    types/
  public/
    patterns/            # background pattern
    animations/          # lottie files
  ```
- No duplication: extract shared logic into hooks/utils.
- **No unnecessary comments.** Code explains itself through naming; comment only a non-obvious "why".

### 4.3 Performance (hard requirement)
Pages listing hundreds of products must scroll smoothly on low-end mobile devices.
- Virtualize long lists/grids; paginate or infinite-scroll from the server.
- `next/image` everywhere with correct `sizes`, lazy loading and placeholders.
- Memoize deliberately: `React.memo` for list items/cards, `useMemo`/`useCallback` only where they prevent real re-renders or expensive work.
- Debounce search input. Keep filter/sort state in URL search params so pages are shareable and server-renderable.
- Small client bundles: dynamic-import heavy client-only components (Lottie, admin editors, maps); keep large libraries out of shared layouts.
- Animate only `transform`/`opacity`; respect `prefers-reduced-motion`.
- High-frequency events (pointer move, scroll) never call React `setState`. Update CSS variables or refs inside `requestAnimationFrame`.
- Off-screen home-page sections render lazily (`content-visibility: auto` or intersection-based rendering).
- Target Lighthouse performance ≥ 90 on mobile.

### 4.4 Localization & RTL
- `<html lang="fa" dir="rtl">`. Use Tailwind logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), never `left`/`right`.
- Show numbers and prices with Persian digits (`Intl.NumberFormat('fa-IR')`), but **accept Persian and English digits** in every input (phone, OTP, PIN, postal code) and normalize before validation.
- Directional icons (arrows, chevrons) flip in RTL.

---

## 5. Backend status

- There is **no external backend yet** and **the visual design is not final**. Both arrive later. Build a neutral, themeable UI on design tokens (CSS variables) so the final design is applied by changing tokens and individual components, not rewriting pages.
- Authentication, SMS, cart storage, orders and admin actions **run on the server** via Next.js Route Handlers / Server Actions, acting as a thin backend layer.
- Persistence during development: SQLite behind repository interfaces (`UserRepository`, `ProductRepository`, `CartRepository`, `OrderRepository`, `DiscountRepository`), so the real backend can replace them without touching UI code.
- Use mock product/category JSON fixtures until the importer (§12) produces real data. Fixtures must match the final `Product`/`Category` types.

---

## 6. App shell & shared UI (foundation phase)

### 6.1 Site structure & routes

```
/                                   Home (vertical stack of horizontal product lists)
/categories                         All categories
/categories/[categorySlug]          Products in a category (subcategories, filters, virtualized grid)
/products/[productSlug]             Product details
/search?q=…                         Search results
/cart                               Shopping cart
/checkout/address                   Delivery address (login required)
/checkout/payment                   Payment (login required)
/checkout/success/[orderId]         Order confirmation
/auth                               Login / sign-up
/account                            User account overview (login required, §10)
/account/orders                     Order list
/account/orders/[orderId]           Order details
/account/profile                    Personal information
/account/addresses                  Saved addresses
/account/security                   Change 6-digit PIN
/account/wishlist                   Favorites
/admin/...                          Admin panel (admin role required)
```

Main navigation path: **categories → products → product details**. Every product page shows breadcrumbs (Home › Category › Subcategory › Product).

### 6.2 Navbar
- Sticky header; shrinks/condenses on scroll (CSS or a cheap scroll listener, no layout thrashing).
- Contents: logo (links home), categories menu (mega-menu on desktop, slide-in drawer on mobile), search field with suggestions, cart icon with item-count badge (opens a mini-cart preview on desktop), account button (shows "ورود / ثبت‌نام" when logged out, user menu when logged in).
- Mobile: compact header plus a bottom navigation bar (Home, Categories, Search, Cart, Account).
- Fully keyboard accessible, RTL-correct. Categories come from the server, so the navbar's static parts stay Server Components.
- A footer with key category links, store address (Shiraz), contact info and trust badges (placeholders).

### 6.3 Loading animation (Lottie)
The UI designer will deliver the Lottie animation later. Build the foundation now:
- A reusable `<Loader />` component with variants: `page` (full-screen/overlay), `section` (inside a card or list area), `inline` (small, e.g. inside buttons).
- It renders a Lottie player loaded with `next/dynamic` (`ssr: false`) so the Lottie runtime never ships in the initial bundle. Until the player loads (or if it fails), a lightweight CSS spinner shows in the same box size, so there is no layout shift.
- The animation source path is a single config constant (e.g. `public/animations/loader.lottie`). Use a placeholder animation for now; replacing the file must be the only step needed when the real one arrives.
- With `prefers-reduced-motion`, show a static frame.
- Used by `app/loading.tsx` and route-segment `loading.tsx` files, form submissions, and the checkout/payment steps. Content areas still use skeletons; the Lottie loader is for full-page and blocking waits.

### 6.4 Torch-reveal background
The app's main background is a dark surface with a pattern that is barely visible, and a soft "torch" light around the cursor reveals the pattern brightly where the cursor is.

- **Assets:** the exported pattern is `assets/background-pattern.svg` (1728×730, 572 paths, all filled `#454749`). Place it in `public/patterns/`. Background color: `#454749` (define as a design token, e.g. `--background`).
- **Reference:** the "Ramses Torch Reveal" card at https://ceena.me/portfolio. Its technique, to reproduce for the full page:
  1. A base layer: the background color.
  2. A **faint layer**: the pattern at very low opacity (~0.1), always visible.
  3. A **torch layer**: the same pattern, brighter, with a CSS `mask-image: radial-gradient(circle ~170px at var(--torch-x) var(--torch-y), #000 0 34%, rgba(0,0,0,.78) 48%, rgba(0,0,0,.26) 68%, transparent 100%)` so only the area around the cursor shows.
  4. Optionally a soft glow: a blurred white radial gradient at the same position with `mix-blend-mode: screen`.
  5. `--torch-opacity` fades the torch in when the pointer moves over the page and out when it leaves.
- **Coloring:** the SVG's paths have the same color as the background (`#454749`), so recolor the pattern instead of using it as-is. Use the SVG as a CSS **mask** on a `div` filled with a color token (`--pattern-faint`, `--pattern-lit`). This makes both pattern tones adjustable without re-exporting. Combine the pattern mask and the radial-gradient mask (`mask-composite: intersect`) for the torch layer. Pick token values that look good and list them in `open-questions.md` for the designer to confirm.
- **Implementation rules:**
  - One `TorchBackground` client component in the root layout, `position: fixed`, `inset: 0`, `z-index` behind content, `pointer-events: none`, `aria-hidden`.
  - A single `pointermove` listener on `window` (passive) writes `--torch-x/--torch-y` on the element inside `requestAnimationFrame`. No React state, no re-renders.
  - Render the pattern as a CSS background/mask image, never as inline SVG in the DOM (572 paths would hurt performance). Optimize the SVG with SVGO first. Decide whether the pattern is tiled (`mask-repeat`) or scaled to cover, and record it in `decisions.md`.
  - Touch devices (`(hover: none)`) and `prefers-reduced-motion`: no tracking. Show the faint pattern only, or a static soft highlight.
  - Content surfaces (cards, panels) sit on top with their own backgrounds so text stays readable. Verify contrast (WCAG AA) for text on the background.

### 6.5 Generic horizontal list
The home page is a **vertical list of sections**, and each section is a **horizontal, swipeable row** of items (e.g. "Newest", "Discounted", "Living room", "Kitchen"). Build one generic component that all rows use:

```tsx
<HorizontalList<Product>
  title="جدیدترین‌ها"
  seeAllHref="/categories/new"
  items={products}
  getKey={(p) => p.id}
  renderItem={(p) => <ProductCard product={p} />}
  itemWidth="w-44 md:w-56"
/>
```

- Generic over the item type, so it works for products, categories, banners or brands.
- Native horizontal scrolling with CSS `scroll-snap`, hidden scrollbar, touch swipe on mobile, mouse-wheel/trackpad support on desktop.
- Previous/next arrow buttons on desktop that scroll by one "page", disabled at the ends, **RTL-aware** (in RTL the list starts on the right and "next" scrolls left).
- Optional header (title, "see all" link), empty state, and skeleton loading state.
- Items render lazily: images load only when near the viewport. Virtualize horizontally when a row can have more than ~30 items.
- Keyboard accessible (focusable items, arrow keys), proper `aria-label`s.
- The home page itself is a Server Component that fetches each row's data and renders rows in order. Rows far below the fold render lazily (§4.3).

---

## 7. Authentication: SMS OTP + 6-digit PIN (TOP PRIORITY)

### 7.1 SMS provider (IPPanel)
- Provider: **IPPanel**, using **pattern (template) SMS**. Reference docs: https://docs.ippanel.com/docs/auth/sms-otp. Use them to confirm the response format and error codes.
- **Confirmed configuration. Do not change the pattern code or the placeholder name:**

  | Setting | Value |
  |---|---|
  | Panel username | `myqq` (reference only; not sent in the API request) |
  | Endpoint | `POST https://edge.ippanel.com/v1/api/send` |
  | Sending type | `pattern` |
  | Pattern code | `efa0jtbqficph9i` |
  | Pattern placeholder | `code` → the OTP goes in `params.code` |
  | Sender number | from `IPPANEL_SENDER_NUMBER` |

- Request headers:
  ```
  Authorization: <IPPANEL_API_KEY>
  Content-Type: application/json
  ```
- Request body (the OTP is generated by our server and passed through `params.code`):
  ```ts
  {
    sending_type: "pattern",
    from_number: process.env.IPPANEL_SENDER_NUMBER,
    code: process.env.IPPANEL_PATTERN_CODE,
    recipients: [normalizedPhone],
    params: { code: otp }
  }
  ```
  `normalizedPhone` is E.164 format, e.g. `+989120000000`.
- Environment variables (server-only; never prefixed with `NEXT_PUBLIC_`, never exposed to the frontend):
  ```
  SMS_PROVIDER=ippanel            # or "console" for local dev
  IPPANEL_API_KEY=                # secret, in .env.local only
  IPPANEL_SENDER_NUMBER=          # assigned sender line, still to be provided
  IPPANEL_PATTERN_CODE=efa0jtbqficph9i
  ```
  Create `.env.example` listing every variable (secrets empty) and make sure `.env*.local` is in `.gitignore`. Validate env vars at startup with zod and fail clearly if `IPPANEL_API_KEY` or `IPPANEL_SENDER_NUMBER` is missing when `SMS_PROVIDER=ippanel`.
- Wrap the provider in an interface (`SmsProvider` with `sendOtp(phone, code)`), implemented by `IppanelSmsProvider`, plus a `ConsoleSmsProvider` that logs the code to the server console for local development.
- Error handling: request timeout; treat any non-2xx response or error payload as a failure; log the provider's error details server-side (never the OTP or API key); show the user a generic "couldn't send the code, try again or use your PIN" message. A failed send must not start the resend cooldown.
- `IPPANEL_SENDER_NUMBER` is not set yet. Track it in `open-questions.md` and use the console provider until it arrives.

### 7.2 User flow
1. **Enter phone number.** Accept `09xxxxxxxxx`, `+989xxxxxxxxx`, `989xxxxxxxxx`, and Persian digits; normalize to E.164 (`+989xxxxxxxxx`).
2. **Server sends the OTP** via SMS. The code-entry screen has:
   - 6 separate digit inputs (shadcn `InputOTP`), auto-advance, paste support, and Web OTP autofill (`autocomplete="one-time-code"`) on supporting mobile browsers.
   - A resend button with a visible countdown (60–120 s).
   - An "edit phone number" link.
   - A clear message: **"If you didn't receive the code, you can log in with your 6-digit password instead."** with a button that switches to PIN entry (only offered for existing accounts that have a PIN).
3. **New user (sign-up):** after OTP verification, the user **creates a 6-digit PIN** (enter + confirm) and optionally enters first/last name. Then the account is created and they are signed in.
4. **Existing user (login):** OTP is the default. PIN login is the fallback.
5. **Forgot PIN:** reset only after a successful OTP verification.
6. The phone number is the unique account identifier. Login and sign-up share the same `/auth` page; the server decides which path applies.
7. After login, redirect to the page the user came from (`/auth?redirect=/checkout/address`), validated to be an internal path, and **merge the guest cart** (§9.3).

### 7.3 Security requirements
- OTP: cryptographically random 6 digits, stored **hashed**, expires in 2 minutes, single use, max 5 verification attempts, then invalidated.
- Rate limits per phone number and per IP on "send OTP" and "verify" (e.g. max 1 send per 60 s and 5 sends per hour per number). This protects the SMS budget.
- PIN: slow hash (argon2 or bcrypt), never logged. Reject trivial PINs (`000000`, `123456`, repeated or sequential digits). Lock PIN login temporarily after 5 failures; OTP unlocks it.
- Sessions: httpOnly, Secure, SameSite=Lax cookies (Auth.js or a signed session). Users have a `role` (`customer` | `admin`). Protect `/account`, `/checkout/*` and `/admin/*` in middleware **and** re-check on the server in every protected action.
- Generic error messages that don't reveal whether a number is registered.
- Same zod schemas validate on the server.

### 7.4 Deliverables for this phase
- `/auth` page (phone → OTP → PIN setup/entry) with loading, error and success states; RTL, mobile-first.
- Route handlers / server actions: send OTP, verify OTP, set PIN, login with PIN, reset PIN, logout, current session.
- `/account` as a protected page proving sessions work.
- Unit tests for phone normalization, OTP generation/verification, rate limiting and PIN rules.

---

## 8. Catalog

- **Home page:** hero/banner area, then a vertical stack of `HorizontalList` rows (featured categories, new arrivals, discounted, per-room collections). Row configuration comes from data so the admin can manage it later.
- **Categories:** hierarchical (category → subcategory). `/categories` shows all; each category page shows its subcategories, then its products.
- **Product list:** virtualized responsive grid of `ProductCard`s; first page server-rendered; infinite scroll or pagination.
- **Search:** debounced suggestions in the navbar; full results at `/search`. Searches Persian and English names.
- **Filters & sort:** price range, subcategory, color, material, size/dimensions, availability; sort by price, newest, popularity. State lives in URL search params. On mobile, filters open in a bottom sheet.
- **Product details:** image gallery (zoom, swipe on mobile), name (Persian + original), price (with discount if any), variants (color/size), dimensions and specs, description, availability, quantity selector, "add to cart", favorite (heart) button (§10.2), breadcrumbs, and a related-products `HorizontalList`.
- Data types (`Product`, `Category`, `Variant`, `Price`) are defined once in `types/` and match the importer output.

---

## 9. Shopping cart & checkout

### 9.1 Cart page (`/cart`)
- Each line: image, name, selected variant, unit price, quantity stepper, line total, remove button.
- Summary: subtotal, discount (if a code is applied), shipping (placeholder until rules are defined), **total**.
- Discount-code field (§11.4).
- Empty-cart state with a link back to categories.
- "Continue to checkout" (ادامه فرآیند خرید) goes to `/checkout/address`. Users who aren't logged in go to `/auth?redirect=/checkout/address` first.
- Add-to-cart gives instant feedback (badge update, toast or mini-cart) with optimistic UI.

### 9.2 Checkout
1. **Address** (`/checkout/address`): choose a saved address or add a new one. Fields: receiver name, receiver mobile, province, city, full address, plaque, unit, 10-digit postal code (validated), optional location on map (later). Addresses are saved to the account.
2. **Payment** (`/checkout/payment`): order review (items, address, totals), then payment. The Iranian payment gateway (e.g. Zarinpal, IDPay, a bank gateway) is **not chosen yet**. Build a `PaymentProvider` interface with a mock provider that simulates success/failure, and list the gateway choice in `open-questions.md`.
3. **Confirmation** (`/checkout/success/[orderId]`): order number, summary, status. The order also appears in `/account`.

- The server is the source of truth for prices: when placing an order, re-read prices, stock and discount validity from the database and recalculate totals. Never trust prices sent from the client.
- Orders have statuses (`pending_payment`, `paid`, `processing`, `shipped`, `delivered`, `cancelled`).

### 9.3 Cart persistence & merging (guest → logged in)
- **Guest users:** the cart lives in the Zustand `cartSlice`, persisted to `localStorage`, so it survives reloads and closing the browser.
- **Logged-in users:** the cart is stored on the server (`CartRepository`), so it follows the user across devices. The client store mirrors it.
- **On login or sign-up:** merge the guest cart into the user's server cart: same product+variant → add quantities (capped by stock and any max-per-order limit); new items → append. Then clear the guest cart from `localStorage`. The user must never lose items by logging in.
- On logout, clear the client cart (the server cart stays with the account).
- Unit-test the merge logic.

---

## 10. User account / profile (`/account`, پنل کاربری)

Every logged-in user has a personal account area to see and manage their information and orders. It reuses the same components as the rest of the app (cards, lists, `Loader`, forms).

### 10.1 Layout
- Desktop: a side menu (on the start side, i.e. right in RTL) with the sections below, content on the other side.
- Mobile: an account home page listing the sections as large tappable rows; each section opens as its own page with a back button.
- Header shows the user's name (or phone number if no name yet) and a short summary: number of active orders, number of saved addresses.
- All pages are server-rendered from the session; `noindex`; protected in middleware and on the server.

### 10.2 Sections
| Route | Section | Contents |
|---|---|---|
| `/account` | Overview (داشبورد) | Greeting, latest 3 orders with status, shortcuts to the other sections |
| `/account/orders` | Orders list (سفارش‌ها) | Tabs or filter by status: **current** (pending payment, paid, processing, shipped), **delivered**, **cancelled**. Each row: order number, date (Persian/Jalali calendar), item count with small thumbnails, total, status badge. Paginated, newest first. Empty state with a link to categories. |
| `/account/orders/[orderId]` | Order details | Status timeline (placed → paid → processing → shipped → delivered), items with image, name, variant, quantity, unit price and line total, subtotal / discount / shipping / total, delivery address, payment method and payment reference, tracking code when shipped. Actions: "buy again" (adds the items to the cart), "pay now" for `pending_payment` orders, cancel while still allowed (rules TBD), download/print invoice (later). |
| `/account/profile` | Personal info (اطلاعات حساب) | First name, last name, optional email, optional national code (10 digits, validated with the Iranian checksum), optional birth date (Jalali date picker). Phone number is shown read-only; changing it requires OTP verification of the new number. |
| `/account/addresses` | Addresses (آدرس‌ها) | List of saved addresses with add / edit / delete / set default. Same form and validation as checkout (§9.2), shared as one component. |
| `/account/security` | Password (رمز ۶ رقمی) | Change the 6-digit PIN (requires current PIN or a fresh OTP). Same PIN rules as §7.3. |
| `/account/wishlist` | Favorites (علاقه‌مندی‌ها) | Products the user saved with the heart button on product cards and product pages; "add to cart" from here. Guest favorites are kept locally and merged on login, like the cart. |
| — | Log out | Ends the session and clears client state (§9.3). |

### 10.3 Rules
- Users can only ever see their own data. Every query is filtered by the session's user ID on the server; an order ID belonging to someone else returns 404.
- Dates are shown in the Jalali calendar and Persian digits; amounts in Toman.
- Order status labels and colors come from one shared mapping used by both the account area and the admin panel.
- Unit-test the ownership checks and the national-code validator.

---

## 11. Admin panel (`/admin`)

- Access requires `role = admin`. Bootstrap admins from an env var (`ADMIN_PHONE_NUMBERS`, comma-separated); admins log in through the same SMS/PIN flow.
- Admin pages are `noindex`, excluded from the sitemap, and dynamically imported so admin code never reaches customer bundles.
- Desktop-first layout with a sidebar; usable on tablet.

### 11.1 Products
- Table with search, filters, pagination; create, edit, delete/archive; manage images, variants, price, stock, category, Persian/English text, SEO fields (slug, meta title/description, image alt text).
- **Import from IKEA link** (§12) as the main way to add products.

### 11.2 Categories
- Create/edit/reorder categories and subcategories; Persian names, slugs, images, SEO intro text.

### 11.3 Orders, users & settings
- Orders: list, details, change status.
- Users: list, search by phone, view orders, change role.
- Settings: AED→Toman exchange rate and markup (used by the importer), store info (address, phone, hours, used in the footer and in SEO structured data), home-page rows, category intro texts.

### 11.4 Discount codes (details to be discussed with me later)
Build the data model, admin UI and server-side validation now; mark rules I haven't confirmed as TBD.
- Fields: code (custom or auto-generated; bulk generation of unique random codes), type (percentage or fixed amount), value, maximum discount amount (for percentages), minimum order amount, start and end date/time, total usage limit (number of uses/people), per-user usage limit, active flag, optional scope (specific categories/products, first order only).
- Validation runs on the server when applied in the cart and again when the order is placed: exists, active, within the date range, usage limits not reached, minimum met, user eligible.
- Usage is counted atomically when an order is paid, so limits can't be exceeded by simultaneous checkouts.
- Clear Persian error messages for each failure reason (expired, used up, minimum not met…).
- Admin can see how many times each code was used and by whom.

---

## 12. IKEA link importer + automatic Persian translation

- In the admin panel, I paste an IKEA product URL (e.g. `https://www.ikea.com/ae/en/p/...`), or a category URL to import several products.
- The server fetches the page and extracts structured data. Prefer the page's embedded structured data (JSON-LD / embedded JSON) over fragile HTML scraping. Extract: name, product type, description, price & currency, images, dimensions/measurements, materials, colors/variants, category path, article number, source URL.
- Normalize into the app's `Product` type and show a **preview form** where I review and edit everything before saving.
- **Automatic Persian translation** of all text fields (name, description, specs, category names) through a server-side `Translator` interface (provider chosen later; key from an env var). Keep the original English next to the Persian. Don't translate product proper names (e.g. "BILLY"); keep them as-is or transliterate.
- Price conversion from AED uses the exchange rate and markup from admin settings (§11.3), never hardcoded.
- Download images and store them on our side instead of hot-linking; generate Persian `alt` text.
- Detect duplicates by article number and offer to update the existing product.
- Handle failures (blocked request, changed page structure) with a clear error and the option to fill fields manually.
- Respect IKEA's terms of use and robots rules: polite fetching, caching, rate limiting, no bulk crawling. Note legal/usage concerns in `open-questions.md`.

---

## 13. SEO (cross-cutting, from the foundation phase onward)

Organic Google search is a primary traffic source. Pages must rank in Persian and English for searches such as:
- `ایکیا شیراز` / `Ikea Shiraz`
- `خرید ایکیا شیراز`
- `خرید لوازم خانگی`
- `خرید لوازم خانگی شیراز`, `خرید مبلمان ایکیا`, and product/category searches (e.g. `خرید کمد ایکیا`, `قفسه کتاب ایکیا`)

Build SEO into the foundation. Every page added later must follow these rules.

### 13.1 Technical SEO (Next.js App Router)
- All indexable pages (home, categories, products, search landing pages) are **server-rendered** with full content and links in the initial HTML. Product names, prices and descriptions are never client-only.
- Metadata API (`generateMetadata`) on every route: unique Persian `<title>` and `meta description`, `alternates.canonical`, Open Graph and Twitter card tags (with product image), `lang="fa"`, `dir="rtl"`.
- Title/description templates, e.g.:
  - Home: `خرید ایکیا در شیراز | خرید لوازم خانگی و مبلمان ایکیا – <Brand>`
  - Category: `خرید {category} ایکیا در شیراز | قیمت و مشخصات – <Brand>`
  - Product: `{product name} ایکیا – خرید در شیراز | <Brand>`
  Titles ≤ 60 characters and descriptions ≤ 160 where possible, most important keyword first.
- `app/sitemap.ts` generates a dynamic sitemap of all categories and products (split above 50,000 URLs) with `lastModified`.
- `app/robots.ts`: allow public pages; disallow `/auth`, `/account`, `/cart`, `/checkout`, `/admin`, API routes and filtered/sorted URL variants; point to the sitemap.
- URLs follow §6.1: `/categories/{slug}`, `/products/{slug}`. Persian slugs are allowed and preferred for Persian keywords. Keep them stable; 301-redirect if one changes.
- Filtered/sorted list URLs are `noindex` or canonical to the unfiltered category page. Pagination pages are indexable with self-canonicals.
- ISR/static generation (`revalidate`) for category and product pages.
- Custom 404 page; missing products return a real 404 via `notFound()`.

### 13.2 Structured data (JSON-LD)
- `Organization` and `WebSite` (with `SearchAction`) on the home page.
- **`LocalBusiness` (`FurnitureStore`/`HomeGoodsStore`)** with the Shiraz address, phone, opening hours, geo coordinates and area served. Values come from admin settings; list them in `open-questions.md` until I provide them.
- `Product` with `Offer` (price, currency, availability), images, brand, SKU on product pages.
- `BreadcrumbList` on category and product pages, matching the visible breadcrumbs.
- Unit test that a sample product's JSON-LD is valid.

### 13.3 On-page content
- One `<h1>` per page containing the main keyword; logical `h2`/`h3` hierarchy; semantic HTML (`header`, `nav`, `main`, `article`, `section`, `footer`).
- Home and each category page have a short, unique Persian intro text (editable in admin) that naturally mentions Shiraz and the category. No keyword stuffing or hidden text.
- Descriptive Persian `alt` text on all product images.
- Internal linking: categories ↔ subcategories ↔ products, related products, breadcrumbs, footer category links.
- Imported IKEA descriptions are translated and lightly rewritten/expanded so pages aren't duplicates of the source.

### 13.4 Performance = ranking
- Core Web Vitals on mobile: LCP < 2.5 s, INP < 200 ms, CLS < 0.1 (§4.3 applies).
- `priority` on the LCP image; fonts via `next/font` with `display: swap`. The torch background and Lottie loader must not delay LCP.

### 13.5 Branding note
- Our site is not IKEA. Use "IKEA" descriptively (e.g. "خرید محصولات ایکیا در شیراز") and avoid anything implying we are the official IKEA store (no IKEA logo as ours, no "IKEA Iran official"). Record this in `decisions.md`.

### 13.6 Outside the code (list in `open-questions.md`)
- Final brand name and domain (one canonical HTTPS host; redirect `www`/non-`www`).
- Register in **Google Search Console** (submit the sitemap) and create a **Google Business Profile** for the Shiraz store. Both are required for local "Shiraz" results and can't be done from code.
- Search Console verification via the Metadata API `verification` field; optional analytics loaded without hurting performance.

---

## 14. Definition of done (every phase)

- `npm run build` and `npm run lint` pass with no errors; TypeScript strict with no `any`.
- Works on mobile and desktop, RTL correct, no layout shift, smooth scrolling, no hydration warnings.
- Every new public page has unique metadata, a canonical URL, appropriate JSON-LD, and is in the sitemap.
- Reused components were used where they fit; no duplicated logic.
- No secrets in code or git.
- `CLAUDE.md` and `docs/memory/*` updated.
- A short summary: what was built, what's pending, and what you need from me.
