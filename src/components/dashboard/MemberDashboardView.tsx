"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  LockKeyhole,
  MapPin,
  Phone,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { BN_MONTHS, toBnDigits } from "@/lib/bengali";
import {
  calculateMonthlyPayable,
  getDividendCategory,
  getDividendMeta,
} from "@/lib/domain";
import { useAppContext } from "@/components/layout/SiteShell";
import { PinChangeForm } from "@/components/auth/PinChangeForm";
import {
  PaymentReceiptData,
  ReceiptModal,
} from "@/components/receipt/ReceiptModal";

interface MemberDashboardProfile {
  id: number;
  memberNo: number;
  memberNoBn: string;
  name: string;
  district: string;
  phone: string | null;
  shares: number;
  paidMonths: number[];
  paidCount: number;
  dueCount: number;
  periodSummary: string;
  payments: PaymentReceiptData[];
}

export function MemberDashboardView() {
  const { user, loadingAuth, openLoginModal, showToast } = useAppContext();
  const [profile, setProfile] = useState<MemberDashboardProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [shareInput, setShareInput] = useState(1);
  const [savingShares, setSavingShares] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceiptData | null>(
    null
  );

  const loadMyProfile = useCallback(async () => {
    if (!user || user.memberNo <= 0) {
      setProfile(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile ?? null);
        if (data.profile) setShareInput(data.profile.shares);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyProfile();
  }, [loadMyProfile]);

  const handleSaveShares = async () => {
    if (!profile) return;
    setSavingShares(true);
    try {
      const res = await fetch(`/api/members/${profile.memberNo}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shares: shareInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "আপডেট করা যায়নি", "error");
        return;
      }
      setProfile((prev) =>
        prev ? { ...prev, shares: data.profile.shares } : prev
      );
      showToast(`শেয়ার সংখ্যা ${toBnDigits(shareInput)}টি আপডেট হয়েছে!`);
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setSavingShares(false);
    }
  };

  if (loadingAuth || loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        প্রোফাইল তথ্য লোড হচ্ছে...
      </div>
    );
  }

  if (!user) {
    return (
      <FadeIn className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emeraldDeep to-emeraldMid text-amber-300 flex items-center justify-center mx-auto shadow-md">
            <LockKeyhole className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-emeraldDeep">
            সদস্য ব্যক্তিগত পোর্টাল
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            আপনার মাসভিত্তিক সঞ্চয়, লভ্যাংশের অবস্থা, শেয়ার সংখ্যা এবং
            ডিজিটাল রশিদ দেখতে সদস্য নং ও পিন দিয়ে লগইন করুন।
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => openLoginModal({ mode: "member" })}
              className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid text-white font-bold py-3 rounded-xl shadow-xs text-sm"
            >
              সদস্য পিন দিয়ে লগইন করুন
            </button>
            <button
              type="button"
              onClick={() => openLoginModal({ mode: "admin" })}
              className="w-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold py-2.5 rounded-xl text-xs"
            >
              ক্যাশিয়ার / অ্যাডমিন লগইন
            </button>
          </div>
        </div>
      </FadeIn>
    );
  }

  if (user.role === "ADMIN" && !profile) {
    return (
      <FadeIn className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-emeraldDeep">
            অ্যাডমিন সেশন সক্রিয়
          </h1>
          <p className="text-sm text-slate-600">
            আপনি অ্যাডমিন অ্যাকাউন্টে লগইন করেছেন। পেমেন্ট যাচাই, সদস্য তালিকা,
            পিন রিসেট ও ভাউচার পরিচালনার জন্য অ্যাডমিন প্যানেলে যান।
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 bg-emeraldDeep hover:bg-emeraldMid text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>অ্যাডমিন প্যানেলে যান</span>
          </Link>
        </div>
      </FadeIn>
    );
  }

  if (!profile) return null;

  const cat = getDividendCategory(profile.paidCount);
  const meta = getDividendMeta(cat);
  const paidSet = new Set(profile.paidMonths);
  const monthlyAmt = calculateMonthlyPayable(profile.shares);

  return (
    <FadeIn className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/15 border border-amber-300/50 text-amber-300 flex items-center justify-center font-bold text-2xl shrink-0">
            {profile.memberNoBn}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold bg-white/15 px-2.5 py-0.5 rounded-full">
                সদস্য নং: {profile.memberNoBn}
              </span>
              <span className="text-xs font-bold bg-amber-400 text-slate-900 px-2.5 py-0.5 rounded-full">
                {meta.shortLabel}
              </span>
            </div>
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-100 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                {profile.district}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-amber-300" />
                {profile.phone || "দেওয়া নেই"}
              </span>
            </div>
          </div>
        </div>

        <Link
          href={`/payment?memberNo=${profile.memberNo}`}
          className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-5 py-3 rounded-xl shadow text-sm shrink-0"
        >
          <Wallet className="w-4 h-4" />
          <span>বকেয়া পরিশোধ করুন</span>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-emerald-200 p-4 text-center shadow-xs">
          <div className="text-xs font-semibold text-emeraldMid">
            পরিশোধিত মাস
          </div>
          <div className="text-2xl font-bold text-emeraldDeep mt-1">
            {toBnDigits(profile.paidCount)} মাস
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-red-200 p-4 text-center shadow-xs">
          <div className="text-xs font-semibold text-red-600">
            বকেয়া (১২ মাসে)
          </div>
          <div className="text-2xl font-bold text-red-700 mt-1">
            {toBnDigits(profile.dueCount)} মাস
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200 p-4 text-center shadow-xs">
          <div className="text-xs font-semibold text-amber-700">
            মোট শেয়ার
          </div>
          <div className="text-2xl font-bold text-amber-900 mt-1">
            {toBnDigits(profile.shares)}টি
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-xs">
          <div className="text-xs font-semibold text-slate-500">
            মাসিক প্রদেয় (শেয়ার+কল্যাণ)
          </div>
          <div className="text-2xl font-bold text-emeraldDeep mt-1">
            ৳ {toBnDigits(monthlyAmt)}
          </div>
        </div>
      </div>

      {/* Eligibility & Decision 8 Share Editor */}
      <div className="grid md:grid-cols-3 gap-6">
        <div
          className={`md:col-span-2 rounded-2xl p-5 border text-sm leading-relaxed ${
            cat === "cat3"
              ? "bg-emerald-50 border-emerald-200 text-emeraldDeep"
              : cat === "cat2"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <h2 className="font-bold text-base mb-1">{meta.title}</h2>
          <p>{meta.description}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-3">
          <label className="text-xs font-bold text-slate-700">
            শেয়ার সংখ্যা পরিবর্তন (সিদ্ধান্ত ৮):
            <input
              type="number"
              min={1}
              max={50}
              value={shareInput}
              onChange={(e) =>
                setShareInput(
                  Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1)
                )
              }
              className="mt-1.5 w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emeraldDeep outline-none focus:border-emeraldMid"
            />
          </label>
          <button
            type="button"
            disabled={savingShares}
            onClick={handleSaveShares}
            className="w-full bg-emeraldDeep hover:bg-emeraldMid disabled:opacity-60 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            {savingShares ? "সেভ হচ্ছে..." : "শেয়ার আপডেট করুন"}
          </button>
        </div>
      </div>

      {/* 12-Month Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-bold text-emeraldDeep">
            ২০২৬ সালের মাসভিত্তিক সঞ্চয় বিবরণী
          </h2>
          <span className="text-xs font-semibold text-emeraldMid bg-emeraldLight px-3 py-1 rounded-full">
            {profile.periodSummary}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {BN_MONTHS.map((mName, idx) => {
            const paid = paidSet.has(idx + 1);
            return paid ? (
              <div
                key={mName}
                className="rounded-xl border border-emerald-200 bg-emeraldLight/70 px-3 py-2.5 flex items-center justify-between"
              >
                <span className="text-xs font-bold text-emeraldDeep">
                  {mName}
                </span>
                <CheckCircle2 className="w-4 h-4 text-emeraldMid" />
              </div>
            ) : (
              <div
                key={mName}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 flex items-center justify-between"
              >
                <span className="text-xs font-medium text-slate-500">
                  {mName}
                </span>
                <XCircle className="w-4 h-4 text-red-400" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Payments */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-emeraldDeep">
            আমার পেমেন্ট ও ডিজিটাল রশিদ
          </h2>
          <span className="text-xs font-bold bg-emeraldLight text-emeraldDeep px-3 py-1 rounded-full">
            {toBnDigits(profile.payments.length)}টি
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
                <th className="py-3 px-4">রসিদ নং</th>
                <th className="py-3 px-4">সময়কাল</th>
                <th className="py-3 px-4">পরিমাণ</th>
                <th className="py-3 px-4">অবস্থা</th>
                <th className="py-3 px-4 text-right">রশিদ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {profile.payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-slate-500 text-sm"
                  >
                    এখনো কোনো অনলাইন পেমেন্ট জমা দেওয়া হয়নি।
                  </td>
                </tr>
              ) : (
                profile.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-mono font-bold text-emeraldDeep">
                      {p.receiptNo}
                    </td>
                    <td className="py-3 px-4">{p.periodLabel}</td>
                    <td className="py-3 px-4 font-bold">
                      ৳ {toBnDigits(p.amount)}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold">
                      {p.status === "VERIFIED" ? (
                        <span className="text-emeraldDeep bg-emeraldLight px-2.5 py-1 rounded-full">
                          যাচাইকৃত
                        </span>
                      ) : p.status === "REJECTED" ? (
                        <span className="text-red-700 bg-red-100 px-2.5 py-1 rounded-full">
                          বাতিল
                        </span>
                      ) : (
                        <span className="text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                          প্রক্রিয়াধীন
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveReceipt({
                            ...p,
                            memberNoBn: profile.memberNoBn,
                            member: {
                              memberNo: profile.memberNo,
                              name: profile.name,
                            },
                          })
                        }
                        className="bg-emeraldLight hover:bg-emeraldDeep text-emeraldDeep hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        রশিদ দেখুন
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member PIN Change Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs max-w-2xl">
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-bold text-emeraldDeep">
            নিরাপত্তা ও ব্যক্তিগত পিন পরিবর্তন
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            পিন পরিবর্তন করলে আপনার অন্যান্য ডিভাইসের পুরোনো লগইন সেশন
            স্বয়ংক্রিয়ভাবে বাতিল হয়ে যাবে।
          </p>
        </div>
        <PinChangeForm />
      </div>

      <ReceiptModal
        payment={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />
    </FadeIn>
  );
}
