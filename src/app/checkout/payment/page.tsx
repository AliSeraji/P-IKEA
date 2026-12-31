import { redirect } from "next/navigation";
import { CART_PATH } from "@/features/cart/cart";
import { CheckoutPage } from "@/features/checkout/components/checkout-page";
import { PaymentStep } from "@/features/checkout/components/payment-step";
import { requireUser } from "@/lib/auth/dal";
import {
  ADDRESS_PARAM,
  ADDRESS_PATH,
  PAYMENT_PATH,
} from "@/lib/checkout/paths";
import { offeredMethods, shippingPrice } from "@/lib/checkout/shipping";
import { buildMetadata, titles } from "@/lib/seo/metadata";

const TITLE = "ارسال و پرداخت";

export const metadata = buildMetadata({
  title: titles.page(TITLE),
  description: "انتخاب روش ارسال، بررسی سفارش و پرداخت.",
  path: PAYMENT_PATH,
  noindex: true,
});

async function Content({
  searchParams,
}: Pick<PageProps<"/checkout/payment">, "searchParams">) {
  // Back to the first step after login: the address belongs to whoever logs in.
  const user = await requireUser(ADDRESS_PATH);
  const addressId = (await searchParams)[ADDRESS_PARAM];
  if (typeof addressId !== "string") redirect(ADDRESS_PATH);

  const [
    { addressRepository, cartRepository, shippingMethodRepository },
    { getOrderableCart },
    { toOrderItems },
    { paymentProvider },
  ] = await Promise.all([
    import("@/lib/repositories/shop"),
    import("@/lib/checkout/cart"),
    import("@/lib/checkout/orders"),
    import("@/lib/checkout/payment"),
  ]);
  const [lines, address, methods] = await Promise.all([
    cartRepository.list(user.id),
    addressRepository.find(user.id, addressId),
    shippingMethodRepository.list(),
  ]);
  const cart = await getOrderableCart(lines);
  if (!cart) redirect(CART_PATH);
  if (!address) redirect(ADDRESS_PATH);

  return (
    <PaymentStep
      address={address}
      methods={offeredMethods(methods, address, cart.subtotal).map(
        (method) => ({
          id: method.id,
          title: method.title,
          note: method.note,
          priceType: method.priceType,
          price: shippingPrice(method, cart.subtotal),
        }),
      )}
      items={toOrderItems(cart)}
      count={cart.count}
      subtotal={cart.subtotal}
      isTestPayment={paymentProvider.isTest}
    />
  );
}

export default function PaymentPage({
  searchParams,
}: PageProps<"/checkout/payment">) {
  return (
    <CheckoutPage title={TITLE} step={2}>
      <Content searchParams={searchParams} />
    </CheckoutPage>
  );
}
