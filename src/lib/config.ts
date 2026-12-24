import { z } from "zod";

// Vercel sets this for every deployment, so a test deployment works without NEXT_PUBLIC_SITE_URL.
const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;

const siteUrl = z
  .url()
  .catch(vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
  .parse(process.env.NEXT_PUBLIC_SITE_URL)
  .replace(/\/+$/, "");

export const SITE_CONFIG = {
  url: siteUrl,
  locale: "fa_IR",
  language: "fa",
  // PLACEHOLDER brand name until the owner provides one (open-questions.md).
  name: "فروشگاه خانه",
  nameLatin: "Home Store",
  tagline: "خرید محصولات ایکیا در شیراز",
  description:
    "خرید آنلاین محصولات ایکیا در شیراز: مبلمان، لوازم خانگی، آشپزخانه، روشنایی و دکوراسیون با قیمت به تومان و ارسال در شیراز.",
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
} as const;

// PLACEHOLDER values until the owner provides store details (open-questions.md).
// null means "unknown": UI shows a placeholder and JSON-LD omits the field.
export const STORE_INFO = {
  city: "شیراز",
  region: "فارس",
  countryCode: "IR",
  streetAddress: null as string | null,
  postalCode: null as string | null,
  phone: null as string | null,
  email: null as string | null,
  openingHours: null as string | null,
  geo: null as { latitude: number; longitude: number } | null,
} as const;

export const LOADER_ANIMATION_SRC = "/animations/loader.json";
export const LOTTIE_WASM_URL = "/animations/dotlottie-player.wasm";
