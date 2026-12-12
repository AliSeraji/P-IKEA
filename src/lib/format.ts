const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const numberFormatter = new Intl.NumberFormat("fa-IR");

export function toEnglishDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    return String(
      persianIndex >= 0 ? persianIndex : ARABIC_DIGITS.indexOf(digit),
    );
  });
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatToman(amount: number): string {
  return `${formatNumber(amount)} تومان`;
}
