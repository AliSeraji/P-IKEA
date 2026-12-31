import { ShoppingBag } from "lucide-react";
import { CategoryTiles } from "@/components/common/category-tiles";
import { EmptyState } from "@/components/common/empty-state";
import { LightPage } from "@/components/layout/light-page";
import { CART_LABEL, CART_PATH } from "@/features/cart/cart";
import { CartView } from "@/features/cart/components/cart-view";
import { env } from "@/lib/env";
import { buildMetadata, titles } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: titles.page(CART_LABEL),
  description: "کالاهایی که برای خرید انتخاب کرده‌اید، با تعداد و جمع قیمت.",
  path: CART_PATH,
  noindex: true,
});

function EmptyCart() {
  return (
    <>
      <EmptyState
        icon={ShoppingBag}
        title="سبد خرید شما خالی است"
        text="از یکی از دسته‌بندی‌ها شروع کنید و کالاهای دلخواه را با دکمه + به سبد اضافه کنید."
      />
      <CategoryTiles />
    </>
  );
}

export default function CartPage() {
  return (
    <LightPage>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-[16px] px-4 pt-5 pb-12 md:gap-[24px] md:px-6 md:pt-8 md:pb-20">
        <h1 className="text-[20px]/[28px] font-extrabold md:text-[30px]/[36px]">
          {CART_LABEL}
        </h1>
        {/* Orders belong to an account, so there is no checkout without login. */}
        <CartView
          emptyContent={<EmptyCart />}
          isCheckoutOpen={env.AUTH_ENABLED}
        />
      </div>
    </LightPage>
  );
}
