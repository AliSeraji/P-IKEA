import Link from "next/link";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG, STORE_INFO } from "@/lib/config";
import { toPersianDigits } from "@/lib/format";
import type { NavCategory } from "./nav-types";

const CUSTOMER_LINKS = [
  { href: "/account/orders", label: "پیگیری سفارش", needsAccount: true },
  { href: "/cart", label: "سبد خرید", needsAccount: false },
  { href: "/account", label: "حساب کاربری", needsAccount: true },
  { href: "/categories", label: "همه دسته‌بندی‌ها", needsAccount: false },
] as const;

type SiteFooterProps = {
  categories: NavCategory[];
  authEnabled: boolean;
};

export function SiteFooter({ categories, authEnabled }: SiteFooterProps) {
  const customerLinks = CUSTOMER_LINKS.filter(
    (link) => authEnabled || !link.needsAccount,
  );
  const address = [
    STORE_INFO.city,
    STORE_INFO.streetAddress ?? "آدرس فروشگاه (به‌زودی)",
  ].join("، ");

  return (
    <footer className="mt-10 border-t bg-surface text-surface-foreground md:mt-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:grid-cols-2 md:gap-10 md:px-6 md:py-12 lg:grid-cols-4">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">{SITE_CONFIG.name}</h2>
          <p className="text-sm leading-7 text-muted-foreground">
            {SITE_CONFIG.description}
          </p>
        </section>

        <nav
          aria-labelledby="footer-categories"
          className="flex flex-col gap-3"
        >
          <h2 id="footer-categories" className="font-bold">
            دسته‌بندی‌ها
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={category.href}
                  className="block py-2 text-muted-foreground hover:text-foreground md:py-1"
                >
                  خرید {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-customers" className="flex flex-col gap-3">
          <h2 id="footer-customers" className="font-bold">
            خدمات مشتریان
          </h2>
          <ul className="flex flex-col text-sm">
            {customerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block py-2 text-muted-foreground hover:text-foreground md:py-1"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section
          aria-labelledby="footer-contact"
          className="flex flex-col gap-3"
        >
          <h2 id="footer-contact" className="font-bold">
            فروشگاه شیراز
          </h2>
          <address className="flex flex-col gap-2 text-sm text-muted-foreground not-italic">
            <span className="flex items-start gap-2">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
              {address}
            </span>
            <span className="flex items-center gap-2">
              <Phone aria-hidden className="size-4 shrink-0" />
              {STORE_INFO.phone ? (
                <a
                  href={`tel:${STORE_INFO.phone}`}
                  dir="ltr"
                  className="hover:text-foreground"
                >
                  {toPersianDigits(STORE_INFO.phone)}
                </a>
              ) : (
                "شماره تماس (به‌زودی)"
              )}
            </span>
          </address>
          <ul aria-label="نمادهای اعتماد" className="mt-2 flex gap-3">
            {["نماد اعتماد", "ساماندهی"].map((badge) => (
              <li
                key={badge}
                className="grid size-20 place-items-center gap-1 rounded-lg border border-dashed p-2 text-center text-[0.65rem] text-muted-foreground"
              >
                <ShieldCheck aria-hidden className="size-5" />
                {badge}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs leading-6 text-muted-foreground md:px-6">
          {SITE_CONFIG.name} فروشگاهی مستقل در شیراز است و نمایندگی رسمی IKEA
          نیست. نام IKEA تنها برای معرفی محصولات به کار رفته است.
        </p>
      </div>
    </footer>
  );
}
