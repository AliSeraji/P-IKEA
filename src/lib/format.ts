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

const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  dateStyle: "long",
  timeZone: "Asia/Tehran",
});

/** "۱۰ دی ۱۴۰۵" */
export function formatDate(timestamp: number): string {
  return dateFormatter.format(timestamp);
}

const thousandsFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 3,
});

/** Compact price tag parts: 5_650_000 → { value: "۵٬۶۵۰", unit: "هزار تومان" }. */
export function formatTomanParts(amount: number): {
  value: string;
  unit: string;
} {
  if (Math.abs(amount) < 1000) {
    return { value: formatNumber(amount), unit: "تومان" };
  }
  return {
    value: thousandsFormatter.format(amount / 1000),
    unit: "هزار تومان",
  };
}
