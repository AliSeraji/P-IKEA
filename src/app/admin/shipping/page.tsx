import { SHIPPING_ADMIN_PATH } from "@/features/admin/admin";
import { AdminPage } from "@/features/admin/components/admin-page";
import { ShippingMethods } from "@/features/admin/components/shipping-methods";
import { requireAdmin } from "@/lib/auth/dal";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "روش‌ها و هزینه ارسال";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "تنظیم روش‌های ارسال و هزینه آن‌ها.",
  path: SHIPPING_ADMIN_PATH,
  noindex: true,
});

async function Content() {
  await requireAdmin(SHIPPING_ADMIN_PATH);
  const { shippingMethodRepository } = await import("@/lib/repositories/shop");
  return <ShippingMethods methods={await shippingMethodRepository.list()} />;
}

export default function ShippingAdminPage() {
  return (
    <AdminPage
      path={SHIPPING_ADMIN_PATH}
      title={TITLE}
      intro="هر روش فقط برای آدرس‌هایی نشان داده می‌شود که در محدوده آن هستند. مشتری هنگام خرید یکی از آن‌ها را انتخاب می‌کند. تغییرها فقط روی سفارش‌های بعدی اثر دارند."
    >
      <Content />
    </AdminPage>
  );
}
