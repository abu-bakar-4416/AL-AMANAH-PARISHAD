import { z } from "zod";
import { toEnDigits } from "./bengali";

export const loginSchema = z.object({
  mode: z.enum(["member", "admin"]),
  memberNo: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === "") return undefined;
      const n = Number.parseInt(toEnDigits(String(val)).replace(/\D/g, ""), 10);
      return Number.isNaN(n) ? undefined : n;
    }),
  pin: z
    .string()
    .min(4, "পিন কোড কমপক্ষে ৪ অক্ষরের হতে হবে")
    .max(20, "পিন কোড অত্যন্ত দীর্ঘ")
    .transform((v) => toEnDigits(v).trim()),
});

export const changePinSchema = z.object({
  currentPin: z
    .string()
    .min(4, "বর্তমান বা অস্থায়ী পিন দিন")
    .max(20)
    .transform((v) => toEnDigits(v).trim()),
  newPin: z
    .string()
    .min(6, "নতুন পিন কমপক্ষে ৬ অঙ্কের হতে হবে")
    .max(20, "নতুন পিন সর্বোচ্চ ২০ অঙ্কের হতে পারবে")
    .transform((v) => toEnDigits(v).trim()),
  confirmPin: z
    .string()
    .min(6, "নিশ্চিতকরণ পিন দিন")
    .max(20)
    .transform((v) => toEnDigits(v).trim()),
});

export const createPaymentSchema = z.object({
  memberNo: z
    .union([z.number(), z.string()])
    .transform((v) => Number.parseInt(toEnDigits(String(v)).replace(/\D/g, ""), 10))
    .refine((n) => Number.isInteger(n) && n > 0, "সঠিক সদস্য নং দিন"),
  paymentType: z.string().min(2, "পেমেন্টের ধরন নির্বাচন করুন").max(120),
  paymentMethod: z.enum(["bkash", "nagad", "rocket", "bank"]),
  senderNumber: z
    .string()
    .min(5, "সঠিক প্রেরক নম্বর বা রেফারেন্স দিন")
    .max(40)
    .transform((v) => toEnDigits(v).trim()),
  trxId: z
    .string()
    .min(4, "সঠিক ট্রানজেকশন আইডি দিন")
    .max(40)
    .transform((v) => v.trim().toUpperCase()),
  amount: z
    .union([z.number(), z.string()])
    .transform((v) => Number.parseInt(toEnDigits(String(v)), 10))
    .refine((n) => Number.isInteger(n) && n >= 20 && n <= 1000000, "সঠিক টাকার পরিমাণ দিন (সর্বনিম্ন ৳২০)"),
  targetYear: z.number().int().min(2026).max(2030).default(2026),
  targetMonths: z.array(z.number().int().min(1).max(12)).default([]),
  periodLabel: z.string().min(2, "মাস বা সময়কাল উল্লেখ করুন").max(100),
});

export const verifyPaymentSchema = z.object({
  action: z.enum(["verify", "reject"]),
  rejectionReason: z.string().max(240).optional(),
  targetMonths: z.array(z.number().int().min(1).max(12)).optional(),
  targetYear: z.number().int().min(2026).max(2030).optional(),
});

export const createMemberSchema = z.object({
  name: z.string().trim().min(2, "সদস্যের পূর্ণ নাম লিখুন").max(120),
  district: z.string().trim().min(2, "জেলা/ঠিকানা লিখুন").max(80).default("ঢাকা"),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (!v || v === "নেই" ? null : v)),
  shares: z.coerce.number().int().min(1).max(50).default(1),
  paidMonthsCount: z.coerce.number().int().min(0).max(12).default(0),
});

export const updateMemberSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  district: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .max(40)
    .nullable()
    .optional()
    .transform((v) => (v === "" || v === "নেই" ? null : v)),
  shares: z.coerce.number().int().min(1).max(50).optional(),
  paidMonths: z.array(z.number().int().min(1).max(12)).optional(),
  year: z.coerce.number().int().min(2026).max(2030).default(2026),
});

export const createVoucherSchema = z.object({
  fundType: z.enum(["GENERAL", "MORABAHA", "WELFARE", "QARD", "OPERATIONAL"]),
  direction: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().trim().min(2, "খাত উল্লেখ করুন").max(100),
  description: z.string().trim().min(3, "বিবরণ লিখুন").max(300),
  amount: z.coerce.number().int().min(1, "টাকার পরিমাণ ১ টাকার বেশি হতে হবে").max(10000000),
  bookRange: z.string().trim().max(80).optional(),
});

export const createNoticeSchema = z.object({
  category: z.enum(["জরুরি", "সভা", "সাধারণ"]),
  title: z.string().trim().min(4, "শিরোনাম লিখুন").max(180),
  body: z.string().trim().min(10, "বিস্তারিত লিখুন").max(2000),
  publishedDateLabel: z.string().trim().min(3).max(60),
  isPinned: z.boolean().default(false),
});

export const projectSchema = z.object({
  title: z.string().trim().min(3, "প্রজেক্টের নাম লিখুন").max(140),
  category: z.enum(["BUSINESS", "SOCIAL", "HUMANITARIAN"]).default("BUSINESS"),
  status: z.enum(["চলমান", "পরিকল্পিত", "সম্পন্ন"]).default("চলমান"),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  budgetLabel: z.string().trim().min(2, "বাজেট/লক্ষ্যমাত্রা লিখুন").max(100),
  investedAmount: z.coerce.number().int().min(0).max(100000000).default(0),
  icon: z.string().trim().max(40).default("sprout"),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  publishedDateLabel: z.string().trim().max(60).default("২৩ ডিসেম্বর, ২০২৬"),
  shortDesc: z.string().trim().min(5, "সংক্ষিপ্ত বিবরণ লিখুন").max(400),
  fullDesc: z.string().trim().min(10, "বিস্তারিত বিবরণ লিখুন").max(3000),
  updates: z
    .array(
      z.object({
        date: z.string().trim().min(2).max(60),
        note: z.string().trim().min(3).max(400),
      })
    )
    .optional(),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, "ছবির শিরোনাম দিন").max(120),
  category: z
    .enum(["BUSINESS", "SOCIAL", "HUMANITARIAN", "EVENT"])
    .default("SOCIAL"),
  imageUrl: z.string().trim().min(1, "ছবির লিংক বা ফাইল দিন").max(500),
  caption: z.string().trim().max(300).optional(),
  publishedDateLabel: z.string().trim().max(60).default("২০২৬"),
});

export const siteSettingsUpdateSchema = z.object({
  settings: z.record(z.string().max(2000)),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "আপনার নাম লিখুন").max(100),
  phone: z.string().trim().min(6, "সঠিক মোবাইল নম্বর দিন").max(30),
  email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল দিন")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(3, "বিষয় উল্লেখ করুন").max(150),
  message: z.string().trim().min(10, "আপনার বার্তা বিস্তারিত লিখুন").max(2000),
});

