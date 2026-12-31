import { redirect } from "next/navigation";
import { TestNotice } from "@/components/common/test-notice";
import { CART_PATH } from "@/features/cart/cart";
import { AddressStep } from "@/features/checkout/components/address-step";
import { CheckoutPage } from "@/features/checkout/components/checkout-page";
import { requireUser } from "@/lib/auth/dal";
import { ADDRESS_PATH } from "@/lib/checkout/paths";
import { env } from "@/lib/env";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "آدرس تحویل";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "انتخاب آدرس تحویل سفارش.",
  path: ADDRESS_PATH,
  noindex: true,
});

async function Content() {
  const user = await requireUser(ADDRESS_PATH);
  const [{ addressRepository, cartRepository }, { getOrderableCart }] =
    await Promise.all([
      import("@/lib/repositories/shop"),
      import("@/lib/checkout/cart"),
    ]);
  const [lines, addresses] = await Promise.all([
    cartRepository.list(user.id),
    addressRepository.list(user.id),
  ]);
  const cart = await getOrderableCart(lines);
  if (!cart) redirect(CART_PATH);

  return (
    <AddressStep
      addresses={addresses}
      receiver={{
        name: [user.firstName, user.lastName].filter(Boolean).join(" "),
        phone: user.phone,
      }}
      count={cart.count}
      subtotal={cart.subtotal}
    />
  );
}

export default function AddressPage() {
  return (
    <CheckoutPage title={TITLE} step={1}>
      {env.DEMO_MODE && (
        <TestNotice>
          این فروشگاه هنوز آزمایشی است. نام، شماره و نشانی واقعی وارد نکنید.
        </TestNotice>
      )}
      <Content />
    </CheckoutPage>
  );
}
