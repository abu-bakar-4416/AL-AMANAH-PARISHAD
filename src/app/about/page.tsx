import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Compass,
  Scale,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/cms";
import { toBnDigits } from "@/lib/bengali";
import {
  FadeIn,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "আল-আমানাহ পরিষদ বাংলাদেশের পরিচিতি, লক্ষ্য ও উদ্দেশ্য, মূল আদর্শ এবং মজলিসে শূরা ও কার্যনির্বাহী নেতৃত্ব কাঠামো।",
};

export default async function AboutPage() {
  const [settings, coreCommittee, memberCount] = await Promise.all([
    getSiteSettings(),
    prisma.committeeMember.findMany({
      where: { committeeType: "CORE" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.member.count({ where: { memberNo: { gt: 0 } } }),
  ]);

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Institutional Hero */}
      <div className="bg-gradient-to-br from-emeraldDeep via-emeraldRich to-emeraldDeep rounded-3xl p-7 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 bg-white/15 text-amber-300 text-xs font-bold px-3.5 py-1 rounded-full">
            <Building2 className="w-3.5 h-3.5" />
            <span>প্রতিষ্ঠানের পরিচিতি • স্থাপিত: ২০২৬ ইং</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight">
            আল-আমানাহ পরিষদ বাংলাদেশ
          </h1>
          <p className="text-base sm:text-lg font-semibold text-amber-300">
            “ভ্রাতৃত্ব, বন্ধন, ঐক্য”
          </p>
          <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
            {settings.hero_subtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white/10 border border-white/20 rounded-2xl p-4 shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-emeraldDeep/70 border border-amber-300/60 p-1.5 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="আল-আমানাহ পরিষদ লোগো"
              width={68}
              height={68}
              className="object-contain"
            />
          </div>
          <div className="text-xs sm:text-sm space-y-1">
            <div>
              <span className="text-emerald-200">কার্যালয়:</span>{" "}
              <strong>{settings.contact_address}</strong>
            </div>
            <div>
              <span className="text-emerald-200">মেয়াদ:</span>{" "}
              <strong>২০২৬ – ২০৩০ ইং</strong>
            </div>
            <div>
              <span className="text-emerald-200">নিবন্ধিত সদস্য:</span>{" "}
              <strong>{toBnDigits(memberCount)} জন</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Vision */}
      <ScrollStagger className="grid md:grid-cols-2 gap-6">
        <ScrollStaggerItem hoverLift>
          <div className="h-full bg-white rounded-3xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-emeraldDeep">
              লক্ষ্য ও উদ্দেশ্য (Mission)
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {settings.about_mission}
            </p>
          </div>
        </ScrollStaggerItem>

        <ScrollStaggerItem hoverLift>
          <div className="h-full bg-white rounded-3xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-goldAccent flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-emeraldDeep">
              রূপকল্প (Vision ২০২৬–২০৩০)
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {settings.about_vision}
            </p>
          </div>
        </ScrollStaggerItem>
      </ScrollStagger>

      {/* Core Values */}
      <div className="space-y-5">
        <ScrollReveal>
          <span className="text-xs font-bold text-emeraldMid bg-emeraldLight px-3 py-1 rounded-full">
            মূল আদর্শ ও স্তম্ভ
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep mt-2">
            আমাদের নীতিমালা ও মূল্যবোধ
          </h2>
        </ScrollReveal>

        <ScrollStagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: BookOpen,
              title: "কুরআন ও সুন্নাহর অনুসরণ",
              desc: "সংগঠনের সকল সঞ্চয়, লেনদেন ও মোরাবাহা ব্যবসা সম্পূর্ণ শরীয়াহসম্মত ও সুদমুক্ত নীতিতে পরিচালিত হয়।",
            },
            {
              icon: ShieldCheck,
              title: "সম্পূর্ণ অরাজনৈতিক অবস্থান",
              desc: "সংগঠনটি কোনো দলীয় বা রাজনৈতিক কার্যক্রমের সাথে সম্পৃক্ত নয়; এটি কেবল ভ্রাতৃত্ব ও কল্যাণে নিবেদিত।",
            },
            {
              icon: Scale,
              title: "আমানতদারিতা ও স্বচ্ছতা",
              desc: "গঠনতন্ত্রের ধারা ৫(খ) অনুযায়ী সকল আয় রশিদের (Receipt) মাধ্যমে এবং ব্যয় ভাউচারের (Voucher) মাধ্যমে সংরক্ষিত হয়।",
            },
            {
              icon: Award,
              title: "শূরাভিত্তিক পরামর্শ ও ঐক্য",
              desc: "সদস্যদের পরামর্শে নির্বাচিত মজলিসে শূরা প্রতি ইংরেজি মাসের প্রথম শুক্রবার এশার পর নীতিগত সিদ্ধান্ত গ্রহণ করে।",
            },
          ].map((val) => {
            const Icon = val.icon;
            return (
              <ScrollStaggerItem key={val.title} hoverLift>
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-emeraldDeep text-amber-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {val.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStagger>
      </div>

      {/* Leadership Structure */}
      <ScrollReveal className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-emeraldDeep flex items-center gap-2">
              <Users className="w-5 h-5 text-emeraldMid" />
              <span>পরিচালনা ও কার্যনির্বাহী নেতৃত্ব (পুনর্গঠিত পর্ষদ)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              ২০ নভেম্বর ২০২৬ শূরা সভার সিদ্ধান্ত ১০ অনুযায়ী পুনর্গঠিত
              কার্যনির্বাহী পর্ষদ
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/constitution"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-emeraldLight text-emeraldDeep px-3.5 py-2 rounded-xl hover:bg-emeraldDeep hover:text-white transition-colors"
            >
              <span>পূর্ণ গঠনতন্ত্র</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/committee"
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-emeraldDeep text-white px-3.5 py-2 rounded-xl hover:bg-emeraldMid transition-colors"
            >
              <span>কমিটি ও সদস্য তালিকা</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <ScrollStagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" staggerDelay={0.05}>
          {coreCommittee.map((c, idx) => (
            <ScrollStaggerItem key={c.id} hoverLift>
              <div className="h-full rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:shadow-xs transition-all p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center shrink-0">
                  {toBnDigits(idx + 1)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                  <p className="text-xs font-medium text-emeraldMid">{c.role}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {c.district}
                  </p>
                </div>
              </div>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </ScrollReveal>
    </FadeIn>
  );
}
