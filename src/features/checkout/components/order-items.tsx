import Link from "next/link";
import { LineSummary } from "@/features/cart/components/line-summary";
import { formatToman } from "@/lib/format";
import type { OrderItem } from "@/types/order";

/** What is ordered, without anything to change. */
export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="grid gap-x-[24px] gap-y-[4px] sm:grid-cols-2">
      {items.map((item) => (
        <li key={`${item.productId}/${item.variantId}`}>
          <Link
            href={item.href}
            className="-mx-[6px] block rounded-[6px] p-[6px] transition-colors outline-none hover:bg-swatch focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LineSummary
              image={item.image}
              name={item.name}
              label={item.label}
              quantity={item.quantity}
              end={
                <span className="font-price">
                  {formatToman(item.unitPrice * item.quantity)}
                </span>
              }
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
