const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function toEnDigits(input: string | number): string {
  return String(input).replace(/[০-৯]/g, (d) => {
    const idx = BN_DIGITS.indexOf(d);
    return idx >= 0 ? String(idx) : d;
  });
}

export function formatMemberNoBn(memberNo: number): string {
  return toBnDigits(String(memberNo).padStart(2, "0"));
}

export function formatTakaBn(amount: number): string {
  return `৳ ${toBnDigits(amount.toLocaleString("en-IN"))}`;
}

export function formatPaidPeriodLabel(months: number[]): string {
  if (!months.length) return "কোনো মাস পরিশোধ করা হয়নি";
  const sorted = [...new Set(months)].sort((a, b) => a - b);
  if (sorted.length === 1) {
    return `${BN_MONTHS[sorted[0] - 1]} মাস (১ মাস)`;
  }
  const isContiguousFromJan =
    sorted[0] === 1 && sorted.every((m, idx) => m === idx + 1);
  if (isContiguousFromJan) {
    return `জানুয়ারি থেকে ${BN_MONTHS[sorted[sorted.length - 1] - 1]} পর্যন্ত`;
  }
  return `${toBnDigits(sorted.length)} মাস (${sorted.map((m) => BN_MONTHS[m - 1]).join(", ")})`;
}
