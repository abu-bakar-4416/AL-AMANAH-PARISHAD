"use client";

import React, { useState } from "react";
import { Calculator, FileSpreadsheet, Printer, Users } from "lucide-react";
import { calculateHonorariumSplit } from "@/lib/domain";
import { toBnDigits } from "@/lib/bengali";
import { FadeIn } from "@/components/ui/MotionPrimitives";

interface VoucherItem {
  id: number;
  voucherNo: string;
  fundType: string;
  direction: string;
  bookRange: string | null;
  category: string;
  description: string;
  amount: number;
}

const SHURA_ATTENDEES = [
  "১. মাওলানা আশরাফুল ইসলাম",
  "২. মাওলানা উমরে আউয়াল আকন্দ",
  "৩. মাওলানা মেহেদী হাসান জীম",
  "৪. মাওলানা মোস্তাকিম বিল্লাহ",
  "৫. মাওলানা আবু বকর সিদ্দীক",
  "৬. হাফেজ আব্দুল্লাহ",
  "৭. মাওলানা কায়কোবাদ",
  "৮. মাওলানা মিসবাহুল ইসলাম",
  "৯. মাওলানা সোহেল আহমদ",
  "১০. মাওলানা যায়েদ আহমদ",
];

export function AccountsView({
  totalIncome,
  totalExpense,
  netCash,
  incomeVouchers,
  expenseVouchers,
}: {
  totalIncome: number;
  totalExpense: number;
  netCash: number;
  incomeVouchers: VoucherItem[];
  expenseVouchers: VoucherItem[];
}) {
  const [sampleProfit, setSampleProfit] = useState(100000);
  const honorarium = calculateHonorariumSplit(Math.max(0, sampleProfit));

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-white/15 text-amber-300 text-xs font-bold px-3 py-1 rounded-full mb-2.5">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>মিটিংয়ের কার্যবিবরণী ও অডিট রিপোর্ট</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
            ২০ নভেম্বর ২০২৬: বার্ষিক হিসাব ও ১০টি সিদ্ধান্ত
          </h1>
          <p className="text-sm text-emerald-100 mt-1.5">
            সময়: সন্ধ্যা ৭ ঘটিকা • স্থান: জামিয়াতুল মা’আরিফ আল-ইসলামিয়া, খিলগাঁও,
            ঢাকা-১২১৯
          </p>
          <p className="text-xs text-emerald-200/90 mt-2 max-w-2xl">
            সভায় সংগঠনের প্রতিষ্ঠালগ্ন থেকে অদ্যাবধি পূর্ণাঙ্গ আর্থিক হিসাব, সঞ্চয়,
            লভ্যাংশ, কল্যাণ ফান্ড, সদস্য ভর্তি, ব্যবসা ও কমিটিসহ ১০টি গুরুত্বপূর্ণ
            সিদ্ধান্ত গৃহীত হয়।
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-5 py-3 rounded-xl shadow transition-colors text-sm shrink-0 self-start lg:self-center"
        >
          <Printer className="w-4 h-4" />
          <span>কার্যবিবরণী প্রিন্ট করুন</span>
        </button>
      </div>

      {/* Present Shura Members */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4 pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-emeraldDeep flex items-center gap-2">
            <Users className="w-5 h-5 text-emeraldMid" />
            <span>সভায় উপস্থিত শূরা সদস্যবৃন্দ (১০ জন)</span>
          </h2>
          <span className="text-xs font-bold bg-emeraldLight text-emeraldDeep px-3 py-1 rounded-full">
            ২০ নভেম্বর ২০২৬
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-sm font-semibold text-slate-700">
          {SHURA_ATTENDEES.map((name) => (
            <div
              key={name}
              className="bg-emeraldLight/60 border border-emerald-200/70 rounded-xl px-3 py-2"
            >
              {name}
            </div>
          ))}
        </div>
      </div>

      {/* Live Financial Summary */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-goldAccent bg-amber-50 px-3 py-1 rounded-full">
              সিদ্ধান্ত ১ • পূর্ণাঙ্গ অডিট প্রতিবেদন (লাইভ লেজার)
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep mt-2">
              সংক্ষিপ্ত হিসাবের তালিকা (প্রতিষ্ঠালগ্ন – বর্তমান)
            </h2>
          </div>
          <a
            href="tel:01317863293"
            className="text-xs font-bold text-emeraldDeep bg-emeraldLight px-3.5 py-2 rounded-xl hover:bg-emeraldMid hover:text-white transition-colors self-start"
          >
            ব্যাখ্যার জন্য যোগাযোগ: ০১৩১৭৮৬৩২৯৩
          </a>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs">
            <div className="text-xs font-bold text-emeraldMid">সর্বমোট আয়</div>
            <div className="text-2xl sm:text-3xl font-bold text-emeraldDeep mt-1">
              {toBnDigits(totalIncome.toLocaleString("en-IN"))}/- টাকা
            </div>
            <div className="text-xs text-slate-500 mt-1">
              বই নং ১–৯ ও যাচাইকৃত অনলাইন রশিদ
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs">
            <div className="text-xs font-bold text-amber-700">সর্বমোট ব্যয়</div>
            <div className="text-2xl sm:text-3xl font-bold text-amber-800 mt-1">
              {toBnDigits(totalExpense.toLocaleString("en-IN"))}/- টাকা
            </div>
            <div className="text-xs text-slate-500 mt-1">
              ব্যবসা, কর্জে হাসানাহ, কল্যাণ ও আনুষঙ্গিক
            </div>
          </div>
          <div className="bg-gradient-to-br from-emeraldDeep to-emeraldRich rounded-2xl p-5 shadow-md text-white">
            <div className="text-xs font-bold text-amber-300">
              অবশিষ্ট টাকা (হাতে নগদ)
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1">
              {toBnDigits(netCash.toLocaleString("en-IN"))}/- টাকা
            </div>
            <div className="text-xs text-emerald-100 mt-1">
              সার্বিক আয়-ব্যয়ের পর নিট স্থিতি
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Income Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="bg-emeraldDeep text-white px-5 py-3.5 font-bold text-base flex items-center justify-between">
              <span>আয়ের বিবরণী (Income)</span>
              <span className="text-amber-300">
                মোট: {toBnDigits(totalIncome.toLocaleString("en-IN"))}/-
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
                    <th className="py-3 px-4">ভাউচার / বই</th>
                    <th className="py-3 px-4">খাত ও বিবরণ</th>
                    <th className="py-3 px-4 text-right">পরিমাণ (৳)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {incomeVouchers.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-emeraldDeep font-mono text-xs">
                          {v.voucherNo}
                        </div>
                        <div className="text-xs text-slate-500">
                          {v.bookRange || "দাপ্তরিক রশিদ"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">
                          {v.category}
                        </div>
                        <div className="text-xs text-slate-500">
                          {v.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
                        {toBnDigits(v.amount.toLocaleString("en-IN"))}/-
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emeraldLight/70 font-bold text-emeraldDeep">
                    <td colSpan={2} className="py-3 px-4">
                      সর্বমোট আয়
                    </td>
                    <td className="py-3 px-4 text-right">
                      {toBnDigits(totalIncome.toLocaleString("en-IN"))}/-
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Expense Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="bg-amber-700 text-white px-5 py-3.5 font-bold text-base flex items-center justify-between">
              <span>ব্যয়ের বিবরণী (Expense)</span>
              <span className="text-amber-100">
                মোট: {toBnDigits(totalExpense.toLocaleString("en-IN"))}/-
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
                    <th className="py-3 px-4">ভাউচার</th>
                    <th className="py-3 px-4">ব্যয়ের খাত ও বিবরণ</th>
                    <th className="py-3 px-4 text-right">পরিমাণ (৳)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {expenseVouchers.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-amber-800">
                        {v.voucherNo}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">
                          {v.category}
                        </div>
                        <div className="text-xs text-slate-500">
                          {v.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
                        {toBnDigits(v.amount.toLocaleString("en-IN"))}/-
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-amber-50 font-bold text-amber-900">
                    <td colSpan={2} className="py-3 px-4">
                      সর্বমোট ব্যয়
                    </td>
                    <td className="py-3 px-4 text-right">
                      {toBnDigits(totalExpense.toLocaleString("en-IN"))}/-
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* 10 Shura Decisions */}
      <div className="space-y-5">
        <div>
          <span className="text-xs font-bold text-emeraldMid bg-emeraldLight px-3 py-1 rounded-full">
            সর্বসম্মত সিদ্ধান্তসমূহ
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep mt-2">
            বার্ষিক শূরা সভার ১০টি সিদ্ধান্ত (২০ নভেম্বর ২০২৬)
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ১
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                আর্থিক হিসাব উপস্থাপন
              </h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              প্রতিষ্ঠালগ্ন থেকে অদ্যাবধি সংগঠনের পূর্ণাঙ্গ আর্থিক হিসাব (আয়
              ৬,৭৬,৭৪০/-, ব্যয় ৫,২৩,৩১৫/-, অবশিষ্ট ১,৫৩,৪২৫/-) সদস্যদের সামনে
              উপস্থাপন ও পর্যালোচনা করা হয়।
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ২
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                সঞ্চয় আদায়ে শৃঙ্খলা ও লটারি পুরস্কার
              </h3>
            </div>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>
                চলতি বছর কোনো সঞ্চয় জমা না দিলে লভ্যাংশ পাবেন না; মূল সঞ্চয়
                বহাল থাকবে।
              </li>
              <li>
                ১–৭ মাস জমাকারীরা{" "}
                <strong>১৫ ডিসেম্বরের মধ্যে ৮ মাস পূর্ণ</strong> করলে লভ্যাংশ
                পাবেন; ৮–১২ মাস জমাকারীরা যোগ্য।
              </li>
              <li>
                ২০২৬-এর পূর্ণ ১২ মাস পরিশোধের পরই ২০২৭-এর সঞ্চয় নেওয়া হবে।
              </li>
              <li>
                টানা ৫ মাস বিলম্বে লভ্যাংশ না পাওয়ার নিয়ম{" "}
                <strong>জানুয়ারি ২০২৭</strong> থেকে কার্যকর।
              </li>
              <li>
                প্রতি ৩ মাস অন্তর (বছরে তিনবার) ভার্চুয়াল সভায় লটারিতে সর্বোচ্চ ৫
                জনে মোট <strong>৫০০ টাকা পুরস্কার</strong>।
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৩
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                কল্যাণ ফান্ড ব্যবস্থাপনা
              </h3>
            </div>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>
                এই ফান্ডের অর্থ <strong>ব্যবসায় ব্যবহার করা যাবে না</strong>;
                উপকমিটির তত্ত্বাবধানে থাকবে।
              </li>
              <li>
                শুধু তিন খাতে ব্যয়:{" "}
                <strong>শিক্ষা, চিকিৎসা ও মানুষকে স্বাবলম্বী করা</strong>।
              </li>
              <li>
                প্রধান: <strong>মাওলানা মিসবাহুল ইসলাম</strong> (০১৮২০৪৩৩৪২২) ও
                সহকারী: <strong>মাওলানা কায়কোবাদ</strong> (০১৭৯৭১১৭৮৫৯)।
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৪
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">লভ্যাংশ হিসাব</h3>
            </div>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>প্রতি বছরের লভ্যাংশ আলাদাভাবে হিসাব করা হবে।</li>
              <li>
                লভ্যাংশ পরবর্তী বছরে আদায় হওয়ায় প্রতি বছর একটি{" "}
                <strong>সম্ভাব্য লভ্যাংশ প্রতিবেদন</strong> উপস্থাপন করা হবে।
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৫
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                লভ্যাংশের ব্যবহার ও বণ্টন
              </h3>
            </div>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>
                আগামী <strong>৫ বছর লভ্যাংশ বণ্টন হবে না</strong>; ৫ বছর পর
                সদস্যদের বুঝিয়ে দেওয়া হবে।
              </li>
              <li>
                লভ্যাংশের অর্থও ব্যবসায় বিনিয়োগ করা হবে, নিষ্ক্রিয় জমা রাখা
                হবে না।
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-goldAccent text-white font-bold flex items-center justify-center text-sm">
                ৬
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                কর্মকর্তাদের সম্মানী (মোট লভ্যাংশের ৩০%)
              </h3>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <div className="bg-emeraldLight/70 rounded-xl p-2.5 flex justify-between items-center">
                <span>
                  <strong>সভাপতি পদ (২০%):</strong> সভাপতি ৪০%, সহ-সভাপতি ৬০%
                </span>
                <span className="font-bold text-emeraldDeep">২০%</span>
              </div>
              <div className="bg-emeraldLight/70 rounded-xl p-2.5 flex justify-between items-center">
                <span>
                  <strong>সেক্রেটারি পদ (৪৫%):</strong> সেক্রেটারি ৭০%, সহকারী
                  ৩০%
                </span>
                <span className="font-bold text-emeraldDeep">৪৫%</span>
              </div>
              <div className="bg-amber-50 rounded-xl p-2.5 flex justify-between items-center">
                <span>
                  <strong>ক্যাশিয়ার পদ (৩৫%):</strong> পুরোটাই ক্যাশিয়ার
                </span>
                <span className="font-bold text-amber-800">৩৫%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৭
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                নতুন সদস্য ভর্তি (২০২৭)
              </h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              ২০২৭ সালে নতুন সদস্য ভর্তি করা যাবে (শর্ত ও যোগ্যতা পূর্বের নিয়মে)।
              তবে তাঁদের আগে <strong>২০২৬ সালের পূর্ণ সঞ্চয় পরিশোধ</strong>{" "}
              করতে হবে, নইলে ২০২৭ সালের সঞ্চয় নেওয়া হবে না।
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৮
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                শেয়ার সংখ্যা পরিবর্তন
              </h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              পুরাতন সদস্যরা ইচ্ছা করলে নিজ শেয়ার সংখ্যা বাড়াতে বা কমাতে
              পারবেন। (সদস্য প্রোফাইল ড্যাশবোর্ড থেকেই শেয়ার সংখ্যা আপডেট করা
              যায়।)
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ৯
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                ব্যবসার ধরন ও বাৎসরিক সভা
              </h3>
            </div>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>
                বাকিতে পণ্য বিক্রয়ের পরিশোধের সর্বোচ্চ মেয়াদ{" "}
                <strong>ডিসেম্বর ২০২৭</strong> পর্যন্ত।
              </li>
              <li>
                বর্তমান <strong>মোরাবাহা ব্যবসা</strong> চলবে; জমি ইত্যাদি
                স্থায়ী সম্পত্তির ব্যবসা আপাতত স্থগিত।
              </li>
              <li>
                ভবিষ্যৎ পরিবর্তন বিষয়ে পরামর্শের জন্য{" "}
                <strong>রমজানের পর এক মাসের মধ্যে</strong> বাৎসরিক সাধারণ সভা
                হবে।
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-emeraldLight to-amber-50/70 rounded-2xl border-2 border-emeraldMid/40 p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-emeraldDeep text-amber-300 font-bold flex items-center justify-center text-sm">
                ১০
              </span>
              <h3 className="font-bold text-emeraldDeep text-lg">
                কমিটি পুনর্গঠন
              </h3>
            </div>
            <p className="text-xs text-slate-600 mb-2">
              মজলিসে শূরার সর্বসম্মতিক্রমে ও মুফতি মোহাম্মদুল্লাহর অনুমতিক্রমে:
            </p>
            <ul className="text-sm text-emeraldDeep space-y-1.5 font-semibold">
              <li>
                • <strong>নতুন সভাপতি:</strong> মাওলানা আশরাফুল ইসলামের স্থলে{" "}
                <strong>জনাব মোহাম্মদ হাফেজ আবদুল্লাহ</strong>
              </li>
              <li>
                • <strong>নতুন নির্বাচন তদারক:</strong> মুফতি মোহাম্মদুল্লাহর
                স্থলে <strong>মাওলানা আশরাফুল ইসলাম</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Decision 6 Honorarium Calculator */}
      <div className="no-print bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emeraldMid bg-emeraldLight px-3 py-1 rounded-full mb-1.5">
              <Calculator className="w-3.5 h-3.5" />
              <span>সিদ্ধান্ত ৬ • সম্মানী ক্যালকুলেটর</span>
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-emeraldDeep">
              সম্ভাব্য বার্ষিক লভ্যাংশ থেকে কর্মকর্তাদের সম্মানী বণ্টন
            </h3>
          </div>
          <div className="w-full md:w-64">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              মোট অর্জিত লভ্যাংশ (৳)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={sampleProfit}
              onChange={(e) =>
                setSampleProfit(Number.parseInt(e.target.value || "0", 10) || 0)
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emeraldDeep focus:border-emeraldMid outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          <div className="bg-emeraldDeep text-white rounded-2xl p-3.5">
            <div className="text-[11px] text-amber-300 font-semibold">
              সম্মানী তহবিল (৩০%)
            </div>
            <div className="text-lg font-bold mt-1">
              ৳ {toBnDigits(honorarium.totalPool.toLocaleString("en-IN"))}
            </div>
          </div>
          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-3.5">
            <div className="text-[11px] text-emeraldDeep font-semibold">
              সভাপতি (২০% × ৪০%)
            </div>
            <div className="text-lg font-bold text-emeraldDeep mt-1">
              ৳ {toBnDigits(honorarium.president.toLocaleString("en-IN"))}
            </div>
          </div>
          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-3.5">
            <div className="text-[11px] text-emeraldDeep font-semibold">
              সহ-সভাপতি (২০% × ৬০%)
            </div>
            <div className="text-lg font-bold text-emeraldDeep mt-1">
              ৳ {toBnDigits(honorarium.vicePresident.toLocaleString("en-IN"))}
            </div>
          </div>
          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-3.5">
            <div className="text-[11px] text-emeraldDeep font-semibold">
              সেক্রেটারি (৪৫% × ৭০%)
            </div>
            <div className="text-lg font-bold text-emeraldDeep mt-1">
              ৳ {toBnDigits(honorarium.secretary.toLocaleString("en-IN"))}
            </div>
          </div>
          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-3.5">
            <div className="text-[11px] text-emeraldDeep font-semibold">
              সহ. সেক্রেটারি (৪৫% × ৩০%)
            </div>
            <div className="text-lg font-bold text-emeraldDeep mt-1">
              ৳{" "}
              {toBnDigits(
                honorarium.assistantSecretary.toLocaleString("en-IN")
              )}
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
            <div className="text-[11px] text-amber-800 font-semibold">
              ক্যাশিয়ার (৩৫%)
            </div>
            <div className="text-lg font-bold text-amber-900 mt-1">
              ৳ {toBnDigits(honorarium.cashier.toLocaleString("en-IN"))}
            </div>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
