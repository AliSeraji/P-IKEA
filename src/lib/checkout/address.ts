import { toNationalPhone } from "@/lib/auth/phone";
import { toPersianDigits } from "@/lib/format";
import type { AddressDetails } from "@/types/order";

/** The copy that an order keeps: later changes to the saved address don't reach it. */
export function toAddressDetails(address: AddressDetails): AddressDetails {
  return {
    receiverName: address.receiverName,
    receiverPhone: address.receiverPhone,
    province: address.province,
    city: address.city,
    street: address.street,
    plaque: address.plaque,
    unit: address.unit,
    postalCode: address.postalCode,
  };
}

/** "فارس، شیراز، خیابان زند، پلاک ۱۲، واحد ۳" */
export function formatAddress({
  province,
  city,
  street,
  plaque,
  unit,
}: AddressDetails): string {
  return toPersianDigits(
    [province, city, street, `پلاک ${plaque}`, unit && `واحد ${unit}`]
      .filter(Boolean)
      .join("، "),
  );
}

export function formatPhone(e164: string): string {
  return toPersianDigits(toNationalPhone(e164));
}
