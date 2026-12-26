"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Award,
  Building,
  Compass,
  Printer,
  ScrollText,
  Target,
} from "lucide-react";
import {
  FadeIn,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";

type SectionFilter = "all" | "intro" | "rules" | "founders" | "shura";

export function ConstitutionView() {
  const [section, setSection] = useState<SectionFilter>("all");

  const showSection = (name: Exclude<SectionFilter, "all">) =>
    section === "all" || section === name;

  const handlePrint = () => {
    setSection("all");
    setTimeout(() => window.print(), 80);
  };

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-6 sm:p-8 text-white shadow-md mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="logo-print-preserve w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-emeraldDeep/60 shadow-lg border-2 border-amber-300/60 shrink-0 p-1.5 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="আল-আমানাহ পরিষদ লোগো"
              width={72}
              height={72}
              className="object-contain"
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-300 text-xs font-bold px-3 py-1 rounded-full mb-2">
              <ScrollText className="w-3.5 h-3.5" />
              <span>দাপ্তরিক নথি • স্থাপিত: ২০২৬ ইং</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              গঠনতন্ত্র ও কার্যবিবরণী শীট
            </h1>
            <p className="text-sm text-emerald-100 mt-1">
              সংগঠনের মূল চালিকাশক্তি ও নথিপত্র — আল-আমানাহ পরিষদ বাংলাদেশ
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="no-print inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-5 py-3 rounded-xl shadow transition-colors text-sm shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>গঠনতন্ত্র প্রিন্ট করুন</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="no-print flex flex-wrap gap-2 mb-8 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {[
          { id: "all", label: "সব দেখুন" },
          { id: "intro", label: "ভূমিকা ও পরিচিতি" },
          { id: "rules", label: "বিধিমালা ও ধারাসমূহ" },
          { id: "founders", label: "উদ্যোক্তাবৃন্দ (২৩ জন)" },
          { id: "shura", label: "কমিটি (পুনর্গঠিত ও প্রতিষ্ঠাকালীন)" },
        ].map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setSection(pill.id as SectionFilter)}
            className={
              section === pill.id
                ? "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emeraldDeep text-white transition-all"
                : "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-emeraldLight hover:text-emeraldDeep transition-all"
            }
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {showSection("intro") && (
          <div className="space-y-6">
            <ScrollReveal className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <div className="text-center mb-5 pb-4 border-b border-slate-100">
                <span className="inline-block text-xs font-bold text-goldAccent bg-amber-50 px-3 py-1 rounded-full mb-2">
                  ভূমিকা ও অনুমোদন
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                  বিসমিল্লাহির রাহমানির রাহিম
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">
                আমরা নিম্নস্বাক্ষরকারী উদ্যোক্তাগণ পরম শ্রদ্ধাবোধ ও ভালোবাসার টানে
                “আল-আমানাহ পরিষদ” নামক এই অরাজনৈতিক, সামাজিক ও কল্যাণমূলক
                সংগঠনটির উদ্যোগ গ্রহণ করেছি। এই পরিষদের মূল চালিকাশক্তি ও প্রধান
                উদ্দেশ্য হলো আমাদের মধ্যকার পারস্পরিক গভীর বন্ধুত্ব, ঐক্য এবং
                সুদৃঢ় ভ্রাতৃত্বের বন্ধনকে আজীবন এক সুতোয় বেঁধে রাখা। ব্যস্ত
                জীবন আর সময়ের স্রোতে আমরা যেন কখনো একে অপরের থেকে দূরে হারিয়ে না
                যাই, বরং সবসময় কাঁধে কাঁধ মিলিয়ে একে অপরের পাশে দাঁড়াতে পারি সেই
                তাগিদ থেকেই আমাদের এই পথচলা। ইসলামের ভ্রাতৃত্ববোধের আদর্শকে বুকে
                ধারণ করে আমরা কেবল নিজেদের বন্ধনকেই মজবুত করতে চাই না, বরং
                আমাদের এই ঐক্যের শক্তিকে কাজে লাগিয়ে সদস্যদের আর্থিক উন্নয়ন, সৎ
                ব্যবসা, আপদকালীন কর্জে হাসানাহ এবং পারস্পরিক সঞ্চয়ের মাধ্যমে
                একটি স্বনির্ভর ও সুশৃঙ্খল সুন্দর সমাজ গড়ে তুলতে চাই। আমাদের
                আন্তরিকতা ও সততাই হবে এই সংগঠনের মূল ভিত্তি। সংগঠনের সুশৃঙ্খল
                পরিচালনা, সম্পূর্ণ স্বচ্ছতা বজায় রাখা, সঠিক নীতি নির্ধারণ এবং
                ভবিষ্যৎ কার্যক্রমকে গতিশীল করতে আজ উপস্থিত ও অনুপস্থিত সকল
                উদ্যোক্তাগণের সর্বসম্মতিক্রমে এবং পরামর্শক্রমে এই গঠনতন্ত্র
                অনুমোদিত ও গৃহীত হলো। আল্লাহ আমাদের এই সৎ উদ্দেশ্যকে কবুল করুন
                এবং আমাদের ভ্রাতৃত্বকে দীর্ঘজীবী করুন। আমিন।
              </p>
            </ScrollReveal>

            <ScrollStagger className="grid md:grid-cols-3 gap-6">
              <ScrollStaggerItem hoverLift>
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow">
                  <h3 className="text-base font-bold text-emeraldDeep mb-3 flex items-center gap-2">
                    <Building className="w-5 h-5 text-emeraldMid" />
                    <span>পরিচিতি</span>
                  </h3>
                  <ul className="text-sm text-slate-700 space-y-2">
                    <li>
                      <strong>প্রতিষ্ঠানের নাম:</strong> আল-আমানাহ পরিষদ বাংলাদেশ
                    </li>
                    <li>
                      <strong>অস্থায়ী কার্যালয়:</strong> নন্দীপাড়া, বাসাবো, ঢাকা
                    </li>
                    <li>
                      <strong>স্থাপিত:</strong> ২০২৬ ইং
                    </li>
                  </ul>
                </div>
              </ScrollStaggerItem>

              <ScrollStaggerItem hoverLift>
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow">
                  <h3 className="text-base font-bold text-emeraldDeep mb-3 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-emeraldMid" />
                    <span>নীতি ও আদর্শ</span>
                  </h3>
                  <ul className="text-sm text-slate-700 space-y-2 list-disc list-inside">
                    <li>কুরআন ও সুন্নাহর নির্দেশনানুযায়ী চলা।</li>
                    <li>কোনো দলীয় বা রাজনৈতিক কার্যক্রমে সম্পৃক্ত না থাকা।</li>
                    <li>ন্যায্যতা, আমানতদারিতা ও ভ্রাতৃত্ব বজায় রাখা।</li>
                  </ul>
                </div>
              </ScrollStaggerItem>

              <ScrollStaggerItem hoverLift>
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow">
                  <h3 className="text-base font-bold text-emeraldDeep mb-3 flex items-center gap-2">
                    <Target className="w-5 h-5 text-emeraldMid" />
                    <span>লক্ষ্য ও উদ্দেশ্য</span>
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    সঞ্চয়, ব্যবসা, কর্জে হাসানাহ, সদস্যদের আর্থিক উন্নয়ন, সামাজিক
                    কল্যাণ ইত্যাদি।
                  </p>
                </div>
              </ScrollStaggerItem>
            </ScrollStagger>
          </div>
        )}

        {showSection("rules") && (
          <ScrollReveal className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-2 h-7 bg-goldWarm rounded-full" />
              <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                মূল বিধিমালা ও ধারাসমূহ
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-emeraldDeep text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ১
                  </span>
                  <h3 className="text-lg font-bold text-emeraldDeep">
                    কমিটি গঠন
                  </h3>
                </div>
                <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                  <p>
                    <strong className="text-emeraldMid">ধারা ১:</strong>{" "}
                    সাধারণ সদস্যদের পরামর্শে শুরা কমিটি নির্বাচন করা হবে।
                  </p>
                  <div>
                    <strong className="text-emeraldMid">ধারা ২:</strong>
                    <ul className="mt-1 space-y-1 pl-4">
                      <li>
                        (ক) মজলিসে শুরা সমিতির সভাপতি, সেক্রেটারি, ক্যাশিয়ার
                        নির্বাচন ও অপসারণ প্রক্রিয়া পরিচালনার জন্য একজন নির্বাচন
                        তদারক নিয়োগ করবে।
                      </li>
                      <li>
                        (খ) সভাপতি, সেক্রেটারি, ক্যাশিয়ার অপসারণের ক্ষেত্রে
                        মজলিসে শুরার বিশেষ মিটিংয়ে তারা উপস্থিত থাকবে না।
                      </li>
                      <li>
                        (গ) নির্বাচন তদারকের সিদ্ধান্তই শুরা মজলিসের বিশেষ
                        মিটিংয়ে চূড়ান্ত ও কার্যকর বলে গণ্য হবে।
                      </li>
                    </ul>
                  </div>
                  <div>
                    <strong className="text-emeraldMid">ধারা ৩:</strong>
                    <ul className="mt-1 space-y-1 pl-4">
                      <li>
                        (ক) সভাপতি, সেক্রেটারি, ক্যাশিয়ার শুরার সদস্য হিসেবে
                        থাকবে। শুরার মাধ্যমে সমিতির সকল নীতি নির্ধারণ ও কার্যক্রম
                        বাস্তবায়ন করবে।
                      </li>
                      <li>
                        (খ) সভাপতি সাধারণ সভা পরিচালনায় প্রধান থাকবে এবং সকল
                        সিদ্ধান্ত গ্রহণে শুরা সদস্যদের পরামর্শক্রমে কাজ করবে।
                      </li>
                      <li>
                        (গ) সভাপতি, সেক্রেটারি, ক্যাশিয়ার শুরার সদস্য হিসেবে
                        সাধারণ কার্যক্রমে পরামর্শ ও আলোচনায় অংশগ্রহণ করবে।
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-emeraldDeep text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ২
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">
                    সদস্যদের অধিকার
                  </h3>
                </div>
                <ul className="text-sm text-slate-700 space-y-2">
                  <li>
                    (ক) শুরা সদস্য নির্বাচনে সাধারণ সদস্যদের মত পেশ করার অধিকার
                    থাকবে।
                  </li>
                  <li>
                    (খ) বার্ষিক সভায় সকল সদস্যদের সার্বিক বিষয়ে মতামত পেশ করার
                    অধিকার থাকবে।
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-emeraldDeep text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ৩
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">
                    সাধারণ সভা
                  </h3>
                </div>
                <ul className="text-sm text-slate-700 space-y-2">
                  <li>
                    (ক) শুরা সদস্যদের সাধারণ সভা প্রতি ইংরেজি মাসের প্রথম
                    শুক্রবার এশার নামাজের পর অনুষ্ঠিত হবে।
                  </li>
                  <li>
                    (খ) সাধারণ সদস্যদের সাধারণ সভা বছরে একবার অনুষ্ঠিত হবে (২০
                    নভে. ২০২৬ সিদ্ধান্ত অনুযায়ী রমজানের পর এক মাসের মধ্যে বাৎসরিক
                    সাধারণ সভা)।
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-emeraldDeep text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ৪
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">মেয়াদ</h3>
                </div>
                <ul className="text-sm text-slate-700 space-y-2">
                  <li>(ক) এই সমিতিটি ২০২৬ থেকে ২০৩০ সাল পর্যন্ত বহাল থাকবে।</li>
                  <li>
                    (খ) প্রতি দুই বছর পর সদস্যদের পরামর্শক্রমে মজলিসে শুরা এবং
                    শুরা সদস্যদের পরামর্শক্রমে সভাপতি, সেক্রেটারি, ক্যাশিয়ার
                    নির্বাচন করা হবে।
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-emeraldDeep text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ৫
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">
                    লেনদেন নীতি
                  </h3>
                </div>
                <ul className="text-sm text-slate-700 space-y-2">
                  <li>
                    (ক) দায়িত্বশীলদের কাউকে পরিবর্তন করা হলে, মজলিসে শুরার
                    সর্বনিম্ন তিন জন উপস্থিত থেকে উক্ত দায়িত্বশীল থেকে হিসাব
                    পরিপূর্ণ বুঝে নিতে হবে।
                  </li>
                  <li>
                    (খ) সমস্ত আয় রশিদের (Receipt) মাধ্যমে এবং ব্যয় ভাউচারের
                    (Voucher) মাধ্যমে করতে হবে।
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-amber-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ৬
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">
                    নিরপেক্ষ নীতি
                  </h3>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  ইহা একটি সম্পূর্ণ অরাজনৈতিক সংস্থা। সুতরাং এই সংস্থার নাম দিয়ে
                  যদি কেউ কোনো ধরনের অনৈসলামিক, অসামাজিক, রাষ্ট্রবিরোধী এবং
                  রাজনৈতিক কোনো কাজে জড়িত হয়, তাহলে এর জন্য সংস্থাটি দায়ী নয়।
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ৭
                  </span>
                  <h3 className="text-base font-bold text-emeraldDeep">
                    বহিষ্কার নীতি
                  </h3>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  যদি কোনো সদস্য সমিতির নিয়ম বহির্ভূত কোনো কাজ করে বা
                  রাষ্ট্রবিরোধী কোনো কাজে জড়িত বলে প্রমাণিত হয়, তাহলে সমিতি থেকে
                  বহিষ্কৃত বলে বিবেচিত হবে।
                </p>
              </div>
            </div>
          </ScrollReveal>
        )}

        {showSection("founders") && (
          <ScrollReveal className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-2 h-7 bg-goldWarm rounded-full" />
              <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                সংগঠনের উদ্যোক্তা সদস্যবৃন্দ (২৩ জন)
              </h2>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="text-base font-bold text-emeraldDeep mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>আনুষ্ঠানিক মিটিংয়ে উপস্থিত ছিলেন</span>
                  <span className="text-xs bg-emeraldLight text-emeraldDeep px-2.5 py-1 rounded-full">
                    ১৪ জন
                  </span>
                </h3>
                <ol className="grid sm:grid-cols-2 gap-2 text-sm text-slate-700">
                  <li>১. মাওলানা আশরাফুল ইসলাম</li>
                  <li>২. মাওলানা উমরে আওয়াল আকন্দ</li>
                  <li>৩. মাওলানা মেহেদি হাসান জীম</li>
                  <li>৪. মাওলানা মুস্তাকিম বিল্লাহ</li>
                  <li>৫. মাওলানা আবু বকর সিদ্দীক</li>
                  <li>৬. মাওলানা মিসবাহুল ইসলাম</li>
                  <li>৭. মুফতি মোহাম্মাদুল্লাহ</li>
                  <li>৮. মাওলানা কায়কোবাদ</li>
                  <li>৯. মাওলানা আব্দুল কাদের</li>
                  <li>১০. মাওলানা রইসুল ইসলাম</li>
                  <li>১১. মাওলানা আসাদুজ্জামান নূর</li>
                  <li>১২. মাওলানা ইউসুফ হাসান</li>
                  <li>১৩. মাওলানা ফিরোজ আহমেদ</li>
                  <li>১৪. মাওলানা সোহেল আহমেদ</li>
                </ol>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="text-base font-bold text-emeraldDeep mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <span>আনুষ্ঠানিক মিটিংয়ে অনুপস্থিত ছিলেন</span>
                  <span className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                    ৯ জন
                  </span>
                </h3>
                <ol className="grid sm:grid-cols-2 gap-2 text-sm text-slate-700">
                  <li>১৫. মাওলানা জায়েদ আহমদ</li>
                  <li>১৬. মাওলানা ইযযুদ্দিন গালিব</li>
                  <li>১৭. মাওলানা আব্দুল্লাহ আল মাসুদ</li>
                  <li>১৮. মাওলানা জাহিদুল ইসলাম রায়হান হাজি</li>
                  <li>১৯. মাওলানা সা&apos;দ আব্দুল্লাহ</li>
                  <li>২০. হাফেজ রুম্মান আলী</li>
                  <li>২১. হাফেজ তানভীর আহমেদ</li>
                  <li>২২. মাওলানা মাহদি হাসান মুন্সিগঞ্জ</li>
                  <li>২৩. হাফেজ আমির উদ্দিন</li>
                </ol>
              </div>
            </div>
          </ScrollReveal>
        )}

        {showSection("shura") && (
          <ScrollReveal className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-2 h-7 bg-goldWarm rounded-full" />
              <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
                কার্যনির্বাহী কমিটি ও মজলিসে শুরা (২০ নভে. ২০২৬ পুনর্গঠিত)
              </h2>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="text-base font-bold text-emeraldDeep mb-4 pb-2 border-b border-slate-100">
                  (ক) পুনর্গঠিত কার্যনির্বাহী পর্ষদ (৬ জন)
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="flex justify-between gap-2">
                    <span>
                      ১. <strong>জনাব মোহাম্মদ হাফেজ আবদুল্লাহ</strong>
                    </span>
                    <span className="text-emeraldMid font-semibold text-right">
                      সভাপতি (সিদ্ধান্ত ১০)
                    </span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span>
                      ২. <strong>মাওলানা উমরে আওয়াল আকন্দ</strong>
                    </span>
                    <span className="text-emeraldMid font-medium text-right">
                      সহ-সভাপতি ও শুরা সদস্য
                    </span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span>
                      ৩. <strong>মাওলানা মেহেদি হাসান জীম</strong>
                    </span>
                    <span className="text-emeraldMid font-medium text-right">
                      সেক্রেটারি ও শুরা সদস্য
                    </span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span>
                      ৪. <strong>মাওলানা আবু বকর সিদ্দীক</strong>
                    </span>
                    <span className="text-emeraldMid font-medium text-right">
                      সহকারী সেক্রেটারি ও শুরা সদস্য
                    </span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span>
                      ৫. <strong>মাওলানা মোস্তাকিম বিল্লাহ</strong>
                    </span>
                    <span className="text-emeraldMid font-medium text-right">
                      ক্যাশিয়ার ও শুরা সদস্য
                    </span>
                  </li>
                  <li className="flex justify-between gap-2">
                    <span>
                      ৬. <strong>মাওলানা আশরাফুল ইসলাম</strong>
                    </span>
                    <span className="text-emeraldMid font-semibold text-right">
                      নির্বাচন তদারক (সিদ্ধান্ত ১০)
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h3 className="text-base font-bold text-emeraldDeep mb-4 pb-2 border-b border-slate-100">
                  (খ) মজলিসে শুরার অন্যান্য সদস্য ও কল্যাণ উপকমিটি
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li>
                    ৭. <strong>মাওলানা মিসবাহুল ইসলাম</strong> (কল্যাণ ফান্ড
                    উপকমিটি প্রধান)
                  </li>
                  <li>
                    ৮. <strong>মাওলানা কায়কোবাদ</strong> (কল্যাণ ফান্ড উপকমিটি
                    সহকারী)
                  </li>
                  <li>
                    ৯. <strong>মাওলানা সোহেল আহমদ</strong>
                  </li>
                  <li>
                    ১০. <strong>মাওলানা যায়েদ আহমদ</strong>
                  </li>
                  <li>
                    ১১. <strong>মাওলানা আসাদুজ্জামান নূর</strong>
                  </li>
                  <li>
                    ১২. <strong>মুফতি মোহাম্মদুল্লাহ</strong> (পূর্বের নির্বাচন
                    তদারক)
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-to-r from-emeraldLight to-amber-50/70 rounded-3xl border-2 border-emeraldMid/30 p-6 sm:p-8 text-center shadow-xs">
              <span className="inline-flex items-center gap-1.5 bg-emeraldDeep text-amber-300 text-xs font-bold px-3.5 py-1 rounded-full mb-3">
                <Award className="w-3.5 h-3.5" />
                <span>ঘোষণা ও অঙ্গীকার</span>
              </span>
              <p className="text-base sm:text-lg font-semibold text-emeraldDeep max-w-3xl mx-auto leading-relaxed">
                “আমরা নিম্নরূপ প্রতিজ্ঞা করছি যে, উপরোক্ত গঠনতন্ত্রের সকল
                নিয়ম-কানুন আমরা সম্পূর্ণ মেনে চলবো এবং আল-আমানাহ পরিষদের লক্ষ্য ও
                উদ্দেশ্য বাস্তবায়নে সর্বদা সচেষ্ট থাকবো।”
              </p>
            </div>
          </ScrollReveal>
        )}
      </div>
    </FadeIn>
  );
}
