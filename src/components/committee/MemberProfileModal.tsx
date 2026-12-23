"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Phone,
  Wallet,
  XCircle,
} from "lucide-react";
import { ModalShell } from "@/components/ui/MotionPrimitives";
import { BN_MONTHS, toBnDigits } from "@/lib/bengali";
import {
  calculateMonthlyPayable,
  getDividendCategory,
  getDividendMeta,
} from "@/lib/domain";
import { useAppContext } from "@/components/layout/SiteShell";

export interface FullMemberProfile {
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
}

export function MemberProfileModal({
  profile,
  onClose,
  onUpdated,
}: {
  profile: FullMemberProfile | null;
  onClose: () => void;
  onUpdated?: (updated: FullMemberProfile) => void;
}) {
  const router = useRouter();
  const { showToast, logout } = useAppContext();
  const [shareInput, setShareInput] = useState(1);
  const [savingShare, setSavingShare] = useState(false);

  useEffect(() => {
    if (profile) {
      setShareInput(profile.shares);
    }
  }, [profile]);

  if (!profile) return null;

  const cat = getDividendCategory(profile.paidCount);
  const meta = getDividendMeta(cat);
  const paidSet = new Set(profile.paidMonths);
  const monthlyAmt = calculateMonthlyPayable(profile.shares);

  const handleSaveShares = async () => {
    setSavingShare(true);
    try {
      const res = await fetch(`/api/members/${profile.memberNo}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shares: shareInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "শেয়ার আপডেট করা যায়নি", "error");
        return;
      }
      showToast(
        `${profile.name}-এর শেয়ার সংখ্যা ${toBnDigits(shareInput)}টি আপডেট হয়েছে!`
      );
      if (onUpdated && data.profile) onUpdated(data.profile);
      router.refresh();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setSavingShare(false);
    }
  };

  return (
    <ModalShell
      open={Boolean(profile)}
      onClose={onClose}
      title="সদস্য প্রোফাইল"
    >
      <div>
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100 pr-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emeraldDeep to-emeraldMid text-amber-300 flex items-center justify-center font-bold text-xl shrink-0 shadow-md">
            {profile.memberNoBn}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold font-mono bg-emeraldLight text-emeraldDeep px-2.5 py-0.5 rounded-lg">
                সদস্য নং: {profile.memberNoBn}
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${
                  cat === "cat3"
                    ? "bg-emeraldLight text-emeraldDeep border-emerald-200"
                    : cat === "cat2"
                      ? "bg-amber-100 text-amber-800 border-amber-200"
                      : "bg-red-100 text-red-700 border-red-200"
                }`}
              >
                {meta.shortLabel}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight">
              {profile.name}
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emeraldMid" />
                {profile.district}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emeraldMid" />
                {profile.phone || "দেওয়া নেই"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 my-4">
          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-semibold text-emeraldDeep">
              পরিশোধিত
            </div>
            <div className="text-lg sm:text-xl font-bold text-emeraldDeep mt-0.5">
              {toBnDigits(profile.paidCount)} মাস
            </div>
          </div>
          <div className="bg-red-50/80 border border-red-200 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-semibold text-red-700">
              বকেয়া (১২ মাসে)
            </div>
            <div className="text-lg sm:text-xl font-bold text-red-700 mt-0.5">
              {toBnDigits(profile.dueCount)} মাস
            </div>
          </div>
          <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 text-center">
            <div className="text-[11px] font-semibold text-amber-800">
              মাসিক শেয়ার+কল্যাণ
            </div>
            <div className="text-lg sm:text-xl font-bold text-amber-900 mt-0.5">
              ৳ {toBnDigits(monthlyAmt)}
            </div>
          </div>
        </div>

        {/* Decision 8 Share Editor */}
        <div className="flex items-end gap-2 mb-4 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          <label className="text-xs font-semibold text-slate-600 flex-1">
            শেয়ার সংখ্যা (সিদ্ধান্ত ৮ অনুযায়ী পরিবর্তনযোগ্য):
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
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-bold text-emeraldDeep outline-none focus:border-emeraldMid"
            />
          </label>
          <button
            type="button"
            disabled={savingShare}
            onClick={handleSaveShares}
            className="bg-emeraldDeep hover:bg-emeraldMid disabled:opacity-60 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            {savingShare ? "সেভ হচ্ছে..." : "আপডেট"}
          </button>
        </div>

        {/* Eligibility Note */}
        <div
          className={`rounded-2xl p-3.5 mb-4 text-xs leading-relaxed border ${
            cat === "cat3"
              ? "bg-emerald-50 border-emerald-200 text-emeraldDeep"
              : cat === "cat2"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {cat === "cat3" && (
            <>
              <strong>লভ্যাংশের অবস্থা (ক্যাটাগরি ৩):</strong> আলহামদুলিল্লাহ!
              আপনি <strong>{toBnDigits(profile.paidCount)} মাস</strong> সঞ্চয়
              দিয়েছেন (শেয়ার: {toBnDigits(profile.shares)}টি)। আপনি ২০২৬ সালের
              লভ্যাংশের যোগ্য।
            </>
          )}
          {cat === "cat2" && (
            <>
              <strong>লভ্যাংশের অবস্থা (ক্যাটাগরি ২):</strong> আপনি{" "}
              <strong>{toBnDigits(profile.paidCount)} মাস</strong> দিয়েছেন।
              লভ্যাংশ পেতে{" "}
              <strong>
                ১৫ ডিসেম্বরের মধ্যে আরও{" "}
                {toBnDigits(Math.max(0, 8 - profile.paidCount))} মাস
              </strong>{" "}
              জমা দিয়ে ৮ মাস পূর্ণ করতে হবে।
            </>
          )}
          {cat === "cat1" && (
            <>
              <strong>লভ্যাংশের অবস্থা (ক্যাটাগরি ১):</strong> চলতি বছরে কোনো
              সঞ্চয় না দেওয়ায় এ বছরের লভ্যাংশ বাতিল; তবে জমাকৃত মূল সঞ্চয় বহাল
              থাকবে।
            </>
          )}
        </div>

        {/* Accurate 12-month Grid */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              মাসভিত্তিক সঞ্চয় বিবরণী (জানুয়ারি – ডিসেম্বর)
            </h4>
            <span className="text-[11px] font-medium text-emeraldMid">
              {profile.periodSummary}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {BN_MONTHS.map((monthName, idx) => {
              const isPaid = paidSet.has(idx + 1);
              return isPaid ? (
                <div
                  key={monthName}
                  className="rounded-xl border border-emerald-200 bg-emeraldLight/70 px-2.5 py-2 flex items-center justify-between gap-1"
                >
                  <span className="text-xs font-semibold text-emeraldDeep">
                    {monthName}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emeraldMid shrink-0" />
                </div>
              ) : (
                <div
                  key={monthName}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 flex items-center justify-between gap-1 opacity-80"
                >
                  <span className="text-xs font-medium text-slate-500">
                    {monthName}
                  </span>
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              router.push(`/payment?memberNo=${profile.memberNo}`);
            }}
            className="flex-1 bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 text-white font-bold py-3 rounded-xl shadow-xs transition-all text-sm flex items-center justify-center gap-2"
          >
            <Wallet className="w-4 h-4 text-amber-300" />
            <span>বকেয়া সঞ্চয় পরিশোধ করুন</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onClose();
            }}
            className="px-4 bg-red-50 hover:bg-red-100 text-red-700 font-semibold py-3 rounded-xl transition-colors text-sm"
          >
            লগআউট
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-colors text-sm"
          >
            বন্ধ
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
