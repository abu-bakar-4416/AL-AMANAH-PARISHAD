export type DividendCategory = "cat1" | "cat2" | "cat3";

export const SHARE_UNIT_AMOUNT = 500;
export const WELFARE_MONTHLY_AMOUNT = 20;

export function getDividendCategory(paidMonthsCount: number): DividendCategory {
  if (paidMonthsCount <= 0) return "cat1";
  if (paidMonthsCount <= 7) return "cat2";
  return "cat3";
}

export function getDividendMeta(category: DividendCategory) {
  switch (category) {
    case "cat3":
      return {
        key: "cat3" as const,
        title: "ক্যাটাগরি ৩ (৮–১২ মাস)",
        shortLabel: "লভ্যাংশের যোগ্য",
        description: "৮ থেকে ১২ মাস সঞ্চয় পূর্ণ হওয়ায় ২০২৬ সালের লভ্যাংশের জন্য নিশ্চিতভাবে যোগ্য।",
        badgeTone: "emerald" as const,
      };
    case "cat2":
      return {
        key: "cat2" as const,
        title: "ক্যাটাগরি ২ (১–৭ মাস)",
        shortLabel: "শর্তসাপেক্ষ (১৫ ডিসে.)",
        description: "১৫ ডিসেম্বরের মধ্যে ৮ মাস পূর্ণ করলে ২০২৬ সালের পূর্ণ লভ্যাংশ পাবেন।",
        badgeTone: "amber" as const,
      };
    case "cat1":
      return {
        key: "cat1" as const,
        title: "ক্যাটাগরি ১ (০ মাস)",
        shortLabel: "লভ্যাংশ বাতিল",
        description: "চলতি বছরে কোনো সঞ্চয় না থাকায় এ বছরের লভ্যাংশ বাতিল; মূল সঞ্চয় বহাল।",
        badgeTone: "rose" as const,
      };
  }
}

export function calculateMonthlyPayable(shares: number): number {
  return Math.max(1, shares) * SHARE_UNIT_AMOUNT + WELFARE_MONTHLY_AMOUNT;
}

export function calculateHonorariumSplit(totalProfit: number) {
  const pool = Math.round(totalProfit * 0.3);
  const presidentPool = Math.round(pool * 0.2);
  const secretaryPool = Math.round(pool * 0.45);
  const cashierPool = Math.round(pool * 0.35);

  return {
    totalPool: pool,
    president: Math.round(presidentPool * 0.4),
    vicePresident: Math.round(presidentPool * 0.6),
    secretary: Math.round(secretaryPool * 0.7),
    assistantSecretary: Math.round(secretaryPool * 0.3),
    cashier: cashierPool,
  };
}

export const PAYMENT_CHANNELS = {
  bkash: {
    id: "bkash" as const,
    name: "বিকাশ (bKash)",
    label: "বিকাশ (পার্সোনাল / মার্চেন্ট)",
    number: "01898-288200",
    note: "বিকাশ অ্যাপ থেকে Send Money করুন এবং ডানপাশের ফর্মে Transaction ID জমা দিন।",
  },
  nagad: {
    id: "nagad" as const,
    name: "নগদ (Nagad)",
    label: "নগদ (পার্সোনাল / মার্চেন্ট)",
    number: "01898-288200",
    note: "নগদ অ্যাপ থেকে Send Money করুন এবং ডানপাশের ফর্মে Transaction ID জমা দিন।",
  },
  rocket: {
    id: "rocket" as const,
    name: "রকেট (Rocket)",
    label: "রকেট (ডাচ-বাংলা মোবাইল ব্যাংকিং)",
    number: "01898-288200",
    note: "রকেট অ্যাপ থেকে টাকা পাঠিয়ে ডানপাশের ফর্মে Transaction ID জমা দিন।",
  },
  bank: {
    id: "bank" as const,
    name: "ব্যাংক ট্রান্সফার",
    label: "ইসলামী ব্যাংক বাংলাদেশ পিএলসি",
    number: "2050-0000-0000-0000",
    note: "অ্যাকাউন্টের নাম: আল-আমানাহ পরিষদ বাংলাদেশ। ডিপোজিট স্লিপ বা ট্রান্সফার রেফারেন্স নম্বর দিন।",
  },
};
