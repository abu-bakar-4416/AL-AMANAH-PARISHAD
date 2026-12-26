import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Landmark,
  ShieldCheck,
  Store,
  TrendingUp,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/cms";
import { sanitizeProjectForViewer } from "@/lib/privacy";
import { toBnDigits } from "@/lib/bengali";
import {
  AnimatedProgressBar,
  FadeIn,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";
import { LoginPromptPanel } from "@/components/auth/LoginPromptPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ব্যবসা ও বাণিজ্যিক কার্যক্রম | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "শরীয়াহসম্মত মোরাবাহা ব্যবসা, বিনিয়োগ নীতি, বাকিতে বিক্রির মেয়াদ এবং ভবিষ্যৎ বাণিজ্যিক পরিকল্পনা।",
};

export default async function BusinessPage() {
  const session = await getSession();
  const [settings, businessProjects, businessVouchers, galleryItems] =
    await Promise.all([
      getSiteSettings(),
      prisma.project.findMany({
        where: { category: "BUSINESS" },
        orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      }),
      session
        ? prisma.voucher.findMany({
            where: { fundType: "MORABAHA" },
            orderBy: { entryDate: "desc" },
          })
        : Promise.resolve(null),
      prisma.galleryItem.findMany({
        where: { category: "BUSINESS" },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const isLoggedIn = Boolean(session);
  const visibleProjects = businessProjects.map((p) =>
    sanitizeProjectForViewer(p, isLoggedIn)
  );
  const totalBusinessExpense = businessVouchers
    ? businessVouchers
        .filter((v) => v.direction === "EXPENSE")
        .reduce((acc, v) => acc + v.amount, 0)
    : null;

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-7 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-300 text-xs font-bold px-3.5 py-1 rounded-full">
            <Store className="w-3.5 h-3.5" />
            <span>শরীয়াহসম্মত বাণিজ্য ও বিনিয়োগ</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
            ব্যবসা ও বাণিজ্যিক কার্যক্রম
          </h1>
          <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
            {settings.business_intro}
          </p>
        </div>

        <div className="bg-white/10 border border-amber-300/35 rounded-2xl p-5 shrink-0">
          {totalBusinessExpense !== null ? (
            <>
              <div className="text-xs text-amber-200 font-semibold">
                মোরাবাহা ব্যবসায় মোট বিনিয়োগ (অডিট অনুযায়ী)
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-1">
                ৳ {toBnDigits(totalBusinessExpense.toLocaleString("en-IN"))}
              </div>
              <Link
                href="/accounts"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline"
              >
                <span>পূর্ণ অডিট হিসাব দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <>
              <div className="text-xs text-amber-200 font-semibold">
                বিনিয়োগ ও ভাউচার অডিট
              </div>
              <div className="text-sm font-semibold mt-1 text-white">
                আর্থিক অঙ্ক দেখতে সদস্য লগইন করুন
              </div>
              <Link
                href="/accounts"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline"
              >
                <span>সদস্য লগইন পাতায় যান</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Commercial Governance Rules (From Verified Nov 20 Decisions) */}
      <ScrollStagger className="grid md:grid-cols-3 gap-5">
        <ScrollStaggerItem hoverLift>
          <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-emeraldDeep">
              ৫ বছর লভ্যাংশ পুনর্বিনিয়োগ (সিদ্ধান্ত ৫)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              আগামী ৫ বছর লভ্যাংশ বণ্টন না করে মূলধন বৃদ্ধির লক্ষ্যে পুনরায়
              মোরাবাহা ব্যবসায় বিনিয়োগ করা হবে; ৫ বছর পর সদস্যদের বুঝিয়ে দেওয়া
              হবে।
            </p>
          </div>
        </ScrollStaggerItem>

        <ScrollStaggerItem hoverLift>
          <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-goldAccent flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-emeraldDeep">
              বাকিতে বিক্রয়ের সময়সীমা (সিদ্ধান্ত ৯)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              মোরাবাহা পদ্ধতিতে বাকিতে পণ্য বিক্রয়ের অর্থ পরিশোধের সর্বোচ্চ মেয়াদ{" "}
              <strong>ডিসেম্বর ২০২৭</strong> পর্যন্ত নির্ধারিত রয়েছে।
            </p>
          </div>
        </ScrollStaggerItem>

        <ScrollStaggerItem hoverLift>
          <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-emeraldLight text-emeraldMid flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-emeraldDeep">
              ভবিষ্যৎ ও স্থায়ী সম্পত্তি নীতি
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              জমি ইত্যাদি স্থায়ী সম্পত্তির ব্যবসা আপাতত স্থগিত রাখা হয়েছে।
              ভবিষ্যৎ ব্যবসার ধরন বিষয়ে রমজানের পর বাৎসরিক সাধারণ সভায় সিদ্ধান্ত
              গৃহীত হবে।
            </p>
          </div>
        </ScrollStaggerItem>
      </ScrollStagger>

      {/* Business Projects from Database */}
      <div className="space-y-4">
        <ScrollReveal className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xl font-bold text-emeraldDeep">
              চলমান ও পরিকল্পিত ব্যবসায়িক প্রজেক্ট
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              অ্যাডমিন প্যানেল থেকে নতুন প্রজেক্ট ও আপডেট যুক্ত করা যায়
            </p>
          </div>
          <Link
            href="/projects"
            className="text-xs font-bold text-emeraldDeep bg-emeraldLight px-3.5 py-2 rounded-xl hover:bg-emeraldDeep hover:text-white transition-colors"
          >
            সকল প্রজেক্ট দেখুন
          </Link>
        </ScrollReveal>

        <ScrollStagger className="grid md:grid-cols-2 gap-6">
          {visibleProjects.map((p) => {
            const updates = p.updates;
            return (
              <ScrollStaggerItem key={p.id} hoverLift>
                <div className="h-full bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-4">
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-48 object-cover rounded-2xl border border-slate-100"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emeraldDeep">
                      {p.status}
                    </span>
                    <span className="text-xs text-slate-500">
                      {p.publishedDateLabel}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-emeraldDeep">
                    {p.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {p.fullDesc}
                  </p>
                  <div className="pt-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                      <span>{p.budgetLabel}</span>
                      <span className="text-emeraldMid">
                        {toBnDigits(p.progress)}%
                      </span>
                    </div>
                    <AnimatedProgressBar percent={p.progress} />
                  </div>
                  {updates.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <div className="text-xs font-bold text-slate-700">
                        সাম্প্রতিক আপডেট:
                      </div>
                      {updates.map((u, idx) => (
                        <div
                          key={idx}
                          className="text-xs text-slate-600 flex items-start gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emeraldMid shrink-0 mt-0.5" />
                          <span>
                            <strong>{u.date}:</strong> {u.note}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStagger>
      </div>

      {/* Business Vouchers (Logged-in members only) */}
      <ScrollReveal>
        {businessVouchers ? (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
              <Landmark className="w-5 h-5 text-emeraldMid" />
              <span>ব্যবসায়িক বিনিয়োগ ও ভাউচার রেকর্ড</span>
            </h2>
            <span className="text-xs font-bold bg-emeraldLight text-emeraldDeep px-3 py-1 rounded-full">
              {toBnDigits(businessVouchers.length)}টি এন্ট্রি
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
                  <th className="py-3 px-4">ভাউচার নং</th>
                  <th className="py-3 px-4">খাত</th>
                  <th className="py-3 px-4">বিবরণ</th>
                  <th className="py-3 px-4 text-right">পরিমাণ (৳)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {businessVouchers.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 px-4 font-mono font-bold text-emeraldDeep">
                      {v.voucherNo}
                    </td>
                    <td className="py-3 px-4 font-semibold">{v.category}</td>
                    <td className="py-3 px-4 text-slate-600">{v.description}</td>
                    <td className="py-3 px-4 text-right font-bold">
                      ৳ {toBnDigits(v.amount.toLocaleString("en-IN"))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <LoginPromptPanel
          compact
          title="ব্যবসায়িক বিনিয়োগ ও ভাউচার রেকর্ড"
          description="মোরাবাহা ব্যবসার ভাউচার ও বিনিয়োগের অঙ্ক দেখতে সদস্য পিন দিয়ে লগইন করুন।"
        />
      )}
      </ScrollReveal>

      {/* Business Gallery if populated */}
      {galleryItems.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-emeraldDeep">
            ব্যবসায়িক কার্যক্রমের স্থিরচিত্র
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs text-slate-600 mt-1">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </FadeIn>
  );
}
