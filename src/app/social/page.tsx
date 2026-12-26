import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  HandHeart,
  HeartPulse,
  Image as ImageIcon,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/cms";
import { sanitizeProjectForViewer } from "@/lib/privacy";
import { toBnDigits } from "@/lib/bengali";
import {
  FadeIn,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";
import { LoginPromptPanel } from "@/components/auth/LoginPromptPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সামাজিক ও মানবিক কার্যক্রম | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "কল্যাণ ফান্ড (শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণ), সুদমুক্ত কর্জে হাসানাহ তহবিল, অ্যাক্টিভিটি রিপোর্ট ও গ্যালারি।",
};

export default async function SocialPage() {
  const session = await getSession();
  const [settings, socialProjects, socialVouchers, welfareCommittee, gallery] =
    await Promise.all([
      getSiteSettings(),
      prisma.project.findMany({
        where: { category: { in: ["SOCIAL", "HUMANITARIAN"] } },
        orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      }),
      session
        ? prisma.voucher.findMany({
            where: { fundType: { in: ["WELFARE", "QARD"] } },
            orderBy: { entryDate: "desc" },
          })
        : Promise.resolve(null),
      session
        ? prisma.committeeMember.findMany({
            where: { committeeType: "WELFARE" },
            orderBy: { sortOrder: "asc" },
          })
        : Promise.resolve([]),
      prisma.galleryItem.findMany({
        where: { category: { in: ["SOCIAL", "HUMANITARIAN", "EVENT"] } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const isLoggedIn = Boolean(session);
  const visibleSocialProjects = socialProjects.map((p) =>
    sanitizeProjectForViewer(p, isLoggedIn)
  );

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-7 sm:p-10 text-white shadow-lg space-y-3">
        <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-300 text-xs font-bold px-3.5 py-1 rounded-full">
          <HeartPulse className="w-3.5 h-3.5" />
          <span>মানবিক সহায়তা ও সামাজিক উন্নয়ন</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
          সামাজিক ও মানবিক কার্যক্রম
        </h1>
        <p className="text-sm sm:text-base text-emerald-100 max-w-3xl leading-relaxed">
          {settings.social_intro}
        </p>
      </div>

      {/* Strict Welfare Fund Isolation Rule (Decision 3) */}
      <ScrollReveal className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950 leading-relaxed">
            <strong>সিদ্ধান্ত ৩ (কল্যাণ ফান্ডের পবিত্রতা):</strong> কল্যাণ
            ফান্ডের (মাসিক ২০ টাকা) কোনো অর্থ{" "}
            <strong>ব্যবসায় ব্যবহার সম্পূর্ণ নিষিদ্ধ</strong>। এটি কেবল তিনটি
            খাতে ব্যয় হয়: <strong>শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণ</strong>।
          </div>
        </div>
        {welfareCommittee.length > 0 ? (
          <div className="flex flex-wrap gap-2 shrink-0">
            {welfareCommittee.map((w) => (
              <a
                key={w.id}
                href={`tel:${w.phone}`}
                className="inline-flex items-center gap-1.5 bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-bold px-3 py-2 rounded-xl"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>
                  {w.name} ({toBnDigits(w.phone)})
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-xs font-semibold bg-white border border-amber-300 text-amber-900 px-3.5 py-2 rounded-xl shrink-0">
            উপকমিটির মোবাইল নম্বর দেখতে সদস্য লগইন করুন
          </div>
        )}
      </ScrollReveal>

      {/* Social & Humanitarian Projects */}
      <ScrollStagger className="grid md:grid-cols-2 gap-6">
        {visibleSocialProjects.map((p) => {
          const isQard = p.category === "HUMANITARIAN";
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
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center">
                    {isQard ? (
                      <HandHeart className="w-5 h-5" />
                    ) : (
                      <HeartPulse className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emeraldDeep">
                    {p.status} • {p.publishedDateLabel}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-emeraldDeep">{p.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {p.fullDesc}
                </p>
                <div className="pt-2 flex items-center justify-between text-xs font-bold text-emeraldMid border-t border-slate-100">
                  <span>{p.budgetLabel}</span>
                  <Link href="/payment" className="hover:underline">
                    কল্যাণ/কর্জে হাসানাহ জমা দিন →
                  </Link>
                </div>
              </div>
            </ScrollStaggerItem>
          );
        })}
      </ScrollStagger>

      {/* Activity Reports (Vouchers - Logged-in members only) */}
      <ScrollReveal>
        {socialVouchers ? (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
              <FileText className="w-5 h-5 text-emeraldMid" />
              <span>কল্যাণ ও কর্জে হাসানাহ কার্যক্রম প্রতিবেদন (ভাউচার)</span>
            </h2>
            <span className="text-xs font-bold bg-emeraldLight text-emeraldDeep px-3 py-1 rounded-full">
              {toBnDigits(socialVouchers.length)}টি এন্ট্রি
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
                {socialVouchers.map((v) => (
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
          title="কল্যাণ ও কর্জে হাসানাহ ভাউচার প্রতিবেদন"
          description="কল্যাণ ও কর্জে হাসানাহ খাতের ভাউচার ও ব্যয়ের হিসাব দেখতে সদস্য পিন দিয়ে লগইন করুন।"
        />
      )}
      </ScrollReveal>

      {/* Photo Gallery */}
      <ScrollReveal className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-emeraldDeep flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-emeraldMid" />
            <span>কার্যক্রমের ফটো গ্যালারি</span>
          </h2>
          <Link
            href="/admin"
            className="text-xs font-semibold text-emeraldMid hover:underline"
          >
            অ্যাডমিন থেকে ছবি যোগ করুন
          </Link>
        </div>

        {gallery.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            এখনো কোনো কার্যক্রমের ছবি আপলোড করা হয়নি। অ্যাডমিন প্যানেলের{" "}
            <strong>প্রজেক্ট ও গ্যালারি</strong> অংশ থেকে যেকোনো সময় বাস্তব
            ছবি যুক্ত করা যাবে।
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-52 object-cover"
                />
                <div className="p-4">
                  <div className="text-[11px] font-semibold text-emeraldMid mb-1">
                    {item.publishedDateLabel}
                  </div>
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
        )}
      </ScrollReveal>
    </FadeIn>
  );
}
