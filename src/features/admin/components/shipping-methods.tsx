"use client";

import { Plus } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import { FormAlert } from "@/components/common/form-alert";
import { Button } from "@/components/ui/button";
import { useActionRequest } from "@/hooks/use-action-request";
import { formatShippingPrice } from "@/lib/checkout/shipping";
import { formatToman } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ShippingMethod } from "@/types/order";
import {
  deleteShippingMethodAction,
  setShippingMethodActiveAction,
} from "../actions";
import { ShippingMethodForm } from "./shipping-method-form";

const ACTION = "h-[44px] rounded-[4px] px-[14px]";

function describeArea({ area, provinces, cities }: ShippingMethod): string {
  if (area === "country") return "همه ایران";
  if (area === "cities") return cities.join("، ");
  return `${provinces.length > 1 ? "استان‌های" : "استان"} ${provinces.join("، ")}`;
}

function describePrice({ priceType, price, freeFrom }: ShippingMethod): string {
  const text = formatShippingPrice(priceType, price);
  return freeFrom === null
    ? text
    : `${text}، رایگان برای خرید بالای ${formatToman(freeFrom)}`;
}

function MethodCard({
  method,
  onEdit,
}: {
  method: ShippingMethod;
  onEdit: () => void;
}) {
  const { pending, error, run } = useActionRequest();
  const [isDeleting, setIsDeleting] = useState(false);
  useLayoutEffect(() => () => setIsDeleting(false), []);
  const { id, title, note, isActive } = method;

  return (
    <li className="flex flex-col gap-[12px] rounded-[4px] border border-divider p-[16px] md:p-[20px]">
      <div className="flex flex-wrap items-start justify-between gap-[12px]">
        <div className="min-w-0 flex-1 basis-[260px] text-[14px]/[26px]">
          <h2 className="flex flex-wrap items-center gap-[10px] text-[16px]/[28px] font-bold">
            {title}
            <span
              className={cn(
                "inline-flex h-[24px] items-center rounded-full px-[10px] text-[12px] leading-none font-normal",
                isActive
                  ? "bg-stock-in-from text-stock-in"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {isActive ? "فعال" : "غیرفعال"}
            </span>
          </h2>
          <p>{describePrice(method)}</p>
          <p className="text-muted-foreground">{describeArea(method)}</p>
          {note && <p className="text-muted-foreground">{note}</p>}
        </div>
        {isDeleting ? (
          <div
            role="group"
            aria-label={`حذف ${title}`}
            className="flex flex-wrap items-center gap-[4px]"
          >
            <span className="text-[14px]/[20px]">حذف شود؟</span>
            <Button
              variant="destructive"
              autoFocus
              disabled={pending}
              className={cn(ACTION, "dark:bg-destructive/10")}
              onClick={() =>
                run(
                  () => deleteShippingMethodAction(id),
                  () => undefined,
                )
              }
            >
              بله، حذف شود
            </Button>
            <Button
              variant="ghost"
              className={ACTION}
              onClick={() => setIsDeleting(false)}
            >
              خیر
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-[4px]">
            <Button variant="ghost" className={ACTION} onClick={onEdit}>
              ویرایش
            </Button>
            <Button
              variant="ghost"
              disabled={pending}
              className={ACTION}
              onClick={() =>
                run(
                  () => setShippingMethodActiveAction(id, !isActive),
                  () => undefined,
                )
              }
            >
              {isActive ? "غیرفعال کردن" : "فعال کردن"}
            </Button>
            <Button
              variant="ghost"
              className={cn(ACTION, "text-destructive hover:text-destructive")}
              onClick={() => setIsDeleting(true)}
            >
              حذف
            </Button>
          </div>
        )}
      </div>
      <FormAlert message={error} />
    </li>
  );
}

/** The ways of shipping with their prices, all set by the admin. */
export function ShippingMethods({ methods }: { methods: ShippingMethod[] }) {
  const [edited, setEdited] = useState<string | "new" | null>(null);
  const close = () => setEdited(null);

  return (
    <div className="flex flex-col gap-[16px]">
      {methods.length === 0 && edited === null && (
        <p className="rounded-[4px] bg-linear-to-l from-stock-low-from to-stock-low-to p-[16px] text-[14px]/[26px] text-stock-low">
          هنوز روش ارسالی تعریف نشده است. تا وقتی دست‌کم یک روش فعال نباشد،
          مشتری‌ها نمی‌توانند سفارش ثبت کنند.
        </p>
      )}
      {methods.length > 0 && (
        <ul className="flex flex-col gap-[12px]">
          {methods.map((method) =>
            method.id === edited ? (
              <li key={method.id}>
                <ShippingMethodForm method={method} onDone={close} />
              </li>
            ) : (
              <MethodCard
                key={method.id}
                method={method}
                onEdit={() => setEdited(method.id)}
              />
            ),
          )}
        </ul>
      )}
      {edited === "new" ? (
        <ShippingMethodForm method={null} onDone={close} />
      ) : (
        <Button
          onClick={() => setEdited("new")}
          className="h-[44px] self-start rounded-[4px] px-[20px]"
        >
          <Plus aria-hidden />
          افزودن روش ارسال
        </Button>
      )}
    </div>
  );
}
