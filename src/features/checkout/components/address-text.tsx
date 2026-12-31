import { formatAddress, formatPhone } from "@/lib/checkout/address";
import { toPersianDigits } from "@/lib/format";
import type { AddressDetails } from "@/types/order";

export function AddressText({ address }: { address: AddressDetails }) {
  return (
    <span className="block text-[14px]/[26px]">
      <span className="flex flex-wrap gap-x-[12px]">
        <span className="font-bold">{address.receiverName}</span>
        <span dir="ltr">{formatPhone(address.receiverPhone)}</span>
      </span>
      <span className="block">{formatAddress(address)}</span>
      <span className="block text-muted-foreground">
        کد پستی {toPersianDigits(address.postalCode)}
      </span>
    </span>
  );
}
