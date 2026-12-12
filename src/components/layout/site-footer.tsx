import Link from "next/link";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG, STORE_INFO } from "@/lib/config";
import { toPersianDigits } from "@/lib/format";
import type { NavCategory } from "./nav-types";

const CUSTOMER_LINKS = [
  { href: "/account/orders", label: "پیگیری سفارش" },
  { href: "/cart", label: "سبد خرید" },
  { href: "/account", label: "حساب کاربری" },
  { href: "/categories", label: "همه دسته‌بندی‌ها" },
] as const;

type SiteFooterProps = {
  categories: NavCategory[];
};

export function SiteFooter({ categories }: SiteFooterProps) {
  const address = [
    STORE_INFO.city,
    STORE_INFO.streetAddress ?? "آدرس فروشگاه (به‌زودی)",
  ].join("، ");

  return (
    <footer className="mt-16 border-t bg-surface text-surface-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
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
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={category.href}
                  className="text-muted-foreground hover:text-foreground"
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
          <ul className="flex flex-col gap-2 text-sm">
            {CUSTOMER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground hover:text-foreground"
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
