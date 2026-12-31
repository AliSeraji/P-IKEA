import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { Suspense } from "react";
import { DirectionProvider } from "@/components/ui/direction";
import {
  MobileBottomNav,
  MobileBottomNavView,
} from "@/components/layout/mobile-bottom-nav";
import { toNavCategories } from "@/components/layout/nav-types";
import { SiteHeader } from "@/components/layout/site-header";
import { TorchBackground } from "@/components/layout/torch-background";
import { SessionBridge } from "@/features/auth/components/session-bridge";
import { SessionUserSync } from "@/features/auth/components/session-user-sync";
import { SITE_CONFIG } from "@/lib/config";
import { getCategories } from "@/lib/data/categories";
import { env } from "@/lib/env";
import { titles } from "@/lib/seo/metadata";
import { StoreHydrator } from "@/store/store-hydrator";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: { default: titles.home(), template: `%s | ${SITE_CONFIG.name}` },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  formatDetection: { telephone: false },
  verification: { google: SITE_CONFIG.googleSiteVerification },
  openGraph: {
    locale: SITE_CONFIG.locale,
    siteName: SITE_CONFIG.name,
    type: "website",
  },
};

// Pages are light; the home page overrides this.
export const viewport: Viewport = {
  themeColor: "#feffff",
  colorScheme: "light",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const categories = toNavCategories(await getCategories());
  const authEnabled = env.AUTH_ENABLED;

  return (
    <html
      lang="fa"
      dir="rtl"
      className={`dark ${vazirmatn.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-full flex-col pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] md:pb-0"
        suppressHydrationWarning
      >
        <DirectionProvider dir="rtl">
          <TorchBackground />
          <StoreHydrator />
          {authEnabled ? (
            <Suspense fallback={null}>
              <SessionBridge />
            </Suspense>
          ) : (
            <SessionUserSync user={null} />
          )}
          <a
            href="#main"
            className="sr-only z-50 rounded-[8px] bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
          >
            رفتن به محتوای اصلی
          </a>
          <SiteHeader categories={categories} authEnabled={authEnabled} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Suspense
            fallback={
              <MobileBottomNavView pathname={null} authEnabled={authEnabled} />
            }
          >
            <MobileBottomNav authEnabled={authEnabled} />
          </Suspense>
        </DirectionProvider>
      </body>
    </html>
  );
}
