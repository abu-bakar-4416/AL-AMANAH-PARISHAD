import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Compass,
  HandHeart,
  HeartPulse,
  Landmark,
  Mail,
  Megaphone,
  PiggyBank,
  Store,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getOrganizationSummary, getPublicOrgStats } from "@/lib/queries";
import { getSiteSettings } from "@/lib/cms";
import { sanitizeProjectForViewer, sanitizePublicText } from "@/lib/privacy";
import { toBnDigits } from "@/lib/bengali";
import {
  AnimatedProgressBar,
  FadeIn,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();
  const [stats, summary, settings, projects, latestNotices] = await Promise.all([
    getPublicOrgStats(2026),
    session ? getOrganizationSummary(2026) : Promise.resolve(null),
    getSiteSettings(),
    prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      take: 3,
    }),
    prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { id: "desc" }],
      take: 3,
    }),
  ]);

  const isLoggedIn = Boolean(session);
  const visibleProjects = projects.map((p) =>
    sanitizeProjectForViewer(p, isLoggedIn)
  );
  const visibleNotices = isLoggedIn
    ? latestNotices
    : latestNotices.map((n) => ({
        ...n,
        title: sanitizePublicText(n.title),
        body: sanitizePublicText(n.body),
      }));

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero-lattice text-white py-14 sm:py-20 overflow-hidden">
        <FadeIn className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="mb-6 flex justify-center">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden bg-emeraldDeep/70 backdrop-blur-md shadow-2xl border-2 border-amber-300/60 ring-4 ring-white/10 p-2 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="আল-আমানাহ পরিষদ বাংলাদেশ অফিসিয়াল লোগো"
                width={128}
                height={128}
                className="object-contain"
                priority
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-amber-300/35 text-emerald-50 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>স্থাপিত: ২০২৬ ইং • অরাজনৈতিক, সামাজিক ও কল্যাণমূলক সংগঠন</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight mb-2.5 leading-tight">
            আল-আমানাহ পরিষদ বাংলাদেশ
          </h1>
          <p className="text-lg sm:text-2xl font-semibold text-amber-300 tracking-wide mb-4">
            “ভ্রাতৃত্ব, বন্ধন, ঐক্য”
          </p>
          <p className="max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-emerald-100/95 leading-relaxed mb-8">
            {settings.hero_subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/accounts"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-goldWarm hover:brightness-105 text-slate-900 font-bold px-5 py-3.5 rounded-xl shadow-lg transition-all text-sm sm:text-base"
            >
              <BarChart3 className="w-4 h-4" />
              <span>আর্থিক হিসাব ও ১০ সিদ্ধান্ত</span>
            </Link>
            <Link
              href="/payment"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold px-5 py-3.5 rounded-xl border border-white/25 transition-all text-sm sm:text-base"
            >
              <Wallet className="w-4 h-4 text-amber-300" />
              <span>পেমেন্ট</span>
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-semibold px-5 py-3.5 rounded-xl border border-white/20 transition-all text-sm sm:text-base"
            >
              <Building2 className="w-4 h-4 text-amber-300" />
              <span>আমাদের সম্পর্কে</span>
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* Urgent Notice Strip */}
      <ScrollReveal delay={0.05} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-20">
        <Link
          href="/notices#categories"
          className="bg-white rounded-2xl border border-amber-300/70 shadow-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emeraldMid transition-all"
        >
          <div className="flex items-start sm:items-center gap-3">
            <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-bold px-3 py-1.5 rounded-xl shrink-0">
              <Megaphone className="w-3.5 h-3.5" />
              <span>২০ নভে. সভার সিদ্ধান্ত</span>
            </span>
            <p className="text-sm font-semibold text-slate-700 leading-snug">
              ১–৭ মাস সঞ্চয়কারী {toBnDigits(stats.cat2)} জন সদস্য ১৫ ডিসেম্বর
              ২০২৬-এর মধ্যে ৮ মাস পূর্ণ করলে এ বছরের লভ্যাংশ পাবেন।
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emeraldDeep bg-emeraldLight px-3.5 py-2 rounded-xl shrink-0 self-end sm:self-center">
            <span>তালিকা দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </ScrollReveal>

      {/* Live Financial (Members Only) & Public Org Dashboard */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        {summary ? (
          <ScrollStagger className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/accounts"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldDeep p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldMid flex items-center justify-center mx-auto mb-2.5">
                  <ArrowDownLeft className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                  ৳ {toBnDigits(summary.totalIncome.toLocaleString("en-IN"))}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  সর্বমোট আয় (রিসিট ১–৪৫০+)
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/accounts"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-goldWarm p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-goldAccent flex items-center justify-center mx-auto mb-2.5">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-amber-700">
                  ৳ {toBnDigits(summary.totalExpense.toLocaleString("en-IN"))}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  সর্বমোট ব্যয় ও বিনিয়োগ
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/accounts"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldMid p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldMid flex items-center justify-center mx-auto mb-2.5">
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emeraldRich">
                  ৳ {toBnDigits(summary.netCash.toLocaleString("en-IN"))}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  অবশিষ্ট তহবিল (ক্যাশ)
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/committee?tab=members"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldDeep p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto mb-2.5">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                  {toBnDigits(stats.totalMembers)} জন
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  {toBnDigits(stats.totalShares)} শেয়ার •{" "}
                  {toBnDigits(stats.cat3)} যোগ্য
                </div>
              </Link>
            </ScrollStaggerItem>
          </ScrollStagger>
        ) : (
          <ScrollStagger className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/committee?tab=members"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldDeep p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto mb-2.5">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                  {toBnDigits(stats.totalMembers)} জন
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  নিবন্ধিত সদস্য
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/constitution"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldMid p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldMid flex items-center justify-center mx-auto mb-2.5">
                  <PiggyBank className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emeraldRich">
                  {toBnDigits(stats.totalShares)} টি
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  মোট সক্রিয় শেয়ার
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/notices#categories"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-goldWarm p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-goldAccent flex items-center justify-center mx-auto mb-2.5">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-amber-700">
                  {toBnDigits(stats.cat3)} জন
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                  পূর্ণ লভ্যাংশের যোগ্য (৮+ মাস)
                </div>
              </Link>
            </ScrollStaggerItem>

            <ScrollStaggerItem hoverLift className="h-full">
              <Link
                href="/accounts"
                className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80 border-t-4 border-t-emeraldDeep p-5 text-center shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto mb-2.5">
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="text-sm sm:text-base font-bold text-emeraldDeep">
                  আয়-ব্যয় ও ভাউচার
                </div>
                <div className="text-xs sm:text-sm text-emeraldMid mt-1 font-semibold">
                  দেখতে সদস্য লগইন করুন →
                </div>
              </Link>
            </ScrollStaggerItem>
          </ScrollStagger>
        )}

        <ScrollReveal className="mt-5 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs grid md:grid-cols-2 gap-5 items-center">
          <div>
            <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-emeraldDeep mb-2">
              <span className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emeraldMid" />
                ২০২৬ সালের সম্মিলিত মাসিক সঞ্চয় অগ্রগতি
              </span>
              <span className="text-emeraldMid">
                {toBnDigits(stats.savingsPct)}%
              </span>
            </div>
            <AnimatedProgressBar
              percent={stats.savingsPct}
              trackClassName="w-full h-3 bg-slate-100 rounded-full overflow-hidden"
              fillClassName="h-full bg-gradient-to-r from-emeraldDeep via-emeraldMid to-amber-400 rounded-full"
            />
            <div className="mt-2 text-xs text-slate-500">
              আদায়কৃত মাস:{" "}
              <strong className="text-emeraldDeep">
                {toBnDigits(stats.totalPaidMonths)}
              </strong>{" "}
              /{" "}
              <strong className="text-slate-700">
                {toBnDigits(stats.totalTargetMonths)}
              </strong>{" "}
              • শর্তসাপেক্ষ:{" "}
              <strong className="text-amber-700">
                {toBnDigits(stats.cat2)}
              </strong>{" "}
              জন
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-emeraldLight/70 border border-emerald-200 rounded-xl p-4">
            <div className="text-xs sm:text-sm text-emeraldDeep">
              <strong className="block">
                ২০ নভেম্বর ২০২৬: বার্ষিক শূরা সভার কার্যবিবরণী
              </strong>
              <span className="text-slate-600">
                জামিয়াতুল মা’আরিফ আল-ইসলামিয়া, খিলগাঁও, ঢাকা-১২১৯
              </span>
            </div>
            <Link
              href="/accounts"
              className="bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors shrink-0"
            >
              পূর্ণ রিপোর্ট পড়ুন
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* Mission & Vision Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ScrollStagger className="grid md:grid-cols-2 gap-5">
          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-emeraldDeep mb-1">
                  লক্ষ্য ও উদ্দেশ্য
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {settings.about_mission}
                </p>
              </div>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-goldAccent flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-emeraldDeep mb-1">
                  ভবিষ্যৎ রূপকল্প (২০২৬–২০৩০)
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {settings.about_vision}
                </p>
              </div>
            </div>
          </ScrollStaggerItem>
        </ScrollStagger>
      </section>

      {/* Business & Social Dual Showcase + 4 Core Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        <ScrollStagger className="grid md:grid-cols-2 gap-6">
          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-gradient-to-br from-emeraldDeep to-emeraldRich rounded-3xl p-6 sm:p-7 text-white shadow-md flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-300 text-xs font-bold px-3 py-1 rounded-full">
                  <Store className="w-3.5 h-3.5" />
                  <span>ব্যবসা ও বাণিজ্যিক উদ্যোগ</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-bold">
                  শরীয়াহসম্মত মোরাবাহা ব্যবসা
                </h2>
                <p className="text-sm text-emerald-100 leading-relaxed">
                  {settings.business_intro}
                </p>
              </div>
              <Link
                href="/business"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-300 hover:underline self-start"
              >
                <span>ব্যবসায়িক কার্যক্রম দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 bg-emeraldLight text-emeraldDeep text-xs font-bold px-3 py-1 rounded-full">
                  <HeartPulse className="w-3.5 h-3.5 text-emeraldMid" />
                  <span>সামাজিক ও মানবিক কার্যক্রম</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                  কল্যাণ ফান্ড ও কর্জে হাসানাহ
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {settings.social_intro}
                </p>
              </div>
              <Link
                href="/social"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emeraldDeep hover:text-emeraldMid self-start"
              >
                <span>সামাজিক কার্যক্রম ও গ্যালারি দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollStaggerItem>
        </ScrollStagger>

        <ScrollStagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-emeraldDeep text-amber-300 flex items-center justify-center mb-4">
                <PiggyBank className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                হালাল সঞ্চয় ও পুরস্কার
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {summary
                  ? "প্রতি শেয়ার ৫০০ টাকা সঞ্চয়। নিয়মিত সঞ্চয়কারীদের উৎসাহে প্রতি ৩ মাসে লটারিতে ৫ জনে মোট ৫০০ টাকা পুরস্কার।"
                  : "কুরআন ও সুন্নাহর আদর্শে মাসিক নিয়মিত সঞ্চয় এবং প্রতি ৩ মাসে নিয়মিত সঞ্চয়কারীদের জন্য উৎসাহমূলক পুরস্কারের ব্যবস্থা।"}
              </p>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-emeraldMid text-white flex items-center justify-center mb-4">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                মোরাবাহা ব্যবসা
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {summary
                  ? "শরীয়াহসম্মত পণ্য ক্রয়-বিক্রয় (বিনিয়োগ ৳ ৪,৮৭,৬২৫)। লভ্যাংশ আগামী ৫ বছর ব্যবসায় পুনর্বিনিয়োগ করা হবে।"
                  : "শরীয়াহসম্মত পণ্য ক্রয়-বিক্রয়ভিত্তিক হালাল বিনিয়োগ। লভ্যাংশ আগামী ৫ বছর মূলধন বৃদ্ধিতে পুনর্বিনিয়োগ করা হবে।"}
              </p>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-goldAccent text-white flex items-center justify-center mb-4">
                <HandHeart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                কর্জে হাসানাহ
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {summary
                  ? "আর্থিক সংকটে সদস্যদের পাশে সুদমুক্ত সহায়তা (এ পর্যন্ত ২৬,৮৪০ টাকা কর্জে হাসানাহ প্রদান)।"
                  : "আর্থিক সংকটে সদস্যদের পাশে দাঁড়ানোর জন্য সম্পূর্ণ সুদমুক্ত মানবিক ঋণ সহায়তা তহবিল।"}
              </p>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem hoverLift>
            <div className="h-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-2xl bg-emeraldRich text-amber-300 flex items-center justify-center mb-4">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                পৃথক কল্যাণ ফান্ড
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                ব্যবসায় ব্যবহার সম্পূর্ণ নিষিদ্ধ; উপকমিটির তত্ত্বাবধানে শুধু
                শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণে ব্যয়।
              </p>
            </div>
          </ScrollStaggerItem>
        </ScrollStagger>
      </section>

      {/* Featured Projects */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ScrollReveal className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-xs font-bold text-emeraldMid bg-emeraldLight px-3 py-1 rounded-full">
              প্রজেক্ট ও উদ্যোগ
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep mt-2">
              গুরুত্বপূর্ণ প্রজেক্টসমূহ
            </h2>
          </div>
          <Link
            href="/projects"
            className="text-xs sm:text-sm font-bold text-emeraldDeep hover:text-emeraldMid inline-flex items-center gap-1"
          >
            <span>সব প্রজেক্ট</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </ScrollReveal>

        <ScrollStagger className="grid md:grid-cols-3 gap-5">
          {visibleProjects.map((p) => (
            <ScrollStaggerItem key={p.id} hoverLift>
              <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold bg-emerald-100 text-emeraldDeep px-2.5 py-0.5 rounded-full">
                      {p.status}
                    </span>
                    <span className="text-slate-500">{p.publishedDateLabel}</span>
                  </div>
                  <h3 className="text-base font-bold text-emeraldDeep mb-1.5">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {p.shortDesc}
                  </p>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>{p.budgetLabel}</span>
                    <span className="text-emeraldMid">
                      {toBnDigits(p.progress)}%
                    </span>
                  </div>
                  <AnimatedProgressBar
                    percent={p.progress}
                    trackClassName="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"
                    fillClassName="h-full bg-emeraldMid rounded-full"
                  />
                </div>
              </div>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </section>

      {/* Latest News & Announcements */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ScrollReveal className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-xs font-bold text-goldAccent bg-amber-50 px-3 py-1 rounded-full">
              সাম্প্রতিক বিজ্ঞপ্তি
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep mt-2">
              সর্বশেষ নোটিশ ও ঘোষণা
            </h2>
          </div>
          <Link
            href="/notices"
            className="text-xs sm:text-sm font-bold text-emeraldDeep hover:text-emeraldMid inline-flex items-center gap-1"
          >
            <span>সকল নোটিশ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </ScrollReveal>

        <ScrollStagger className="grid md:grid-cols-3 gap-5">
          {visibleNotices.map((n) => (
            <ScrollStaggerItem key={n.id} hoverLift>
              <Link
                href="/notices"
                className="h-full block bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emeraldMid hover:shadow-md transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold bg-emeraldLight text-emeraldDeep px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                    <Bell className="w-3 h-3" />
                    {n.category}
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {n.publishedDateLabel}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {n.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2">{n.body}</p>
              </Link>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>
      </section>

      {/* Bottom CTA */}
      <ScrollReveal direction="scale" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
        <div className="bg-gradient-to-r from-emeraldLight via-white to-amber-50/70 rounded-3xl border border-emeraldMid/30 p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
              সদস্য সেবা ও সরাসরি যোগাযোগ
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              আপনার মাসিক শেয়ার/কল্যাণ ফান্ড পরিশোধ করুন অথবা যেকোনো পরামর্শের
              জন্য দপ্তরে বার্তা পাঠান।
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/payment"
              className="inline-flex items-center gap-2 bg-emeraldDeep hover:bg-emeraldMid text-white font-bold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              <Wallet className="w-4 h-4 text-amber-300" />
              <span>অনলাইন পেমেন্ট</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:border-emeraldMid text-emeraldDeep font-bold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              <Mail className="w-4 h-4 text-emeraldMid" />
              <span>যোগাযোগ করুন</span>
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
