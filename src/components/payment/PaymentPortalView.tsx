"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Copy,
  FileCheck2,
  History,
  Lock,
  Receipt,
  Smartphone,
} from "lucide-react";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { BN_MONTHS, toBnDigits } from "@/lib/bengali";
import { calculateMonthlyPayable, PAYMENT_CHANNELS } from "@/lib/domain";
import { useAppContext, type AuthUser } from "@/components/layout/SiteShell";
import { LoginPromptPanel } from "@/components/auth/LoginPromptPanel";
import {
  PaymentReceiptData,
  ReceiptModal,
} from "@/components/receipt/ReceiptModal";

interface PickerMember {
  memberNo: number;
  memberNoBn: string;
  name: string;
  district: string;
  shares: number;
}

export function PaymentPortalView({
  members,
  initialUser = null,
}: {
  members: PickerMember[];
  initialUser?: AuthUser | null;
}) {
  const searchParams = useSearchParams();
  const { user, loadingAuth, openLoginModal, showToast } = useAppContext();
  const effectiveUser = user ?? (loadingAuth ? initialUser : null);
  const prefilledMember =
    members.length === 1 && effectiveUser && effectiveUser.memberNo > 0
      ? members[0]
      : null;

  const [payMethod, setPayMethod] =
    useState<keyof typeof PAYMENT_CHANNELS>("bkash");
  const [selectedMemberNo, setSelectedMemberNo] = useState<string>(
    prefilledMember ? String(prefilledMember.memberNo) : ""
  );
  const [memberName, setMemberName] = useState(
    prefilledMember ? prefilledMember.name : ""
  );
  const [payType, setPayType] = useState("মাসিক শেয়ার ও কল্যাণ ফান্ড (উভয়)");
  const [targetYear, setTargetYear] = useState<number>(2026);
  const [selectedMonths, setSelectedMonths] = useState<number[]>([12]);
  const [periodLabel, setPeriodLabel] = useState("ডিসেম্বর ২০২৬");
  const [amount, setAmount] = useState<string>(
    prefilledMember
      ? String(calculateMonthlyPayable(prefilledMember.shares))
      : ""
  );
  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [history, setHistory] = useState<PaymentReceiptData[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceiptData | null>(
    null
  );

  // Sync quick picker with query param or logged-in user
  useEffect(() => {
    const qNo = searchParams.get("memberNo");
    const targetNo =
      qNo || (user && user.memberNo > 0 ? String(user.memberNo) : "");
    if (targetNo) {
      const found = members.find((m) => String(m.memberNo) === targetNo);
      if (found) {
        setSelectedMemberNo(String(found.memberNo));
        setMemberName(found.name);
        setAmount(
          String(calculateMonthlyPayable(found.shares) * Math.max(1, selectedMonths.length))
        );
      }
    }
  }, [searchParams, user, members]);

  // Fetch authenticated payment history
  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    setLoadingHistory(true);
    fetch("/api/payments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { payments: [] }))
      .then((d) => setHistory(d.payments || []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [user]);

  const applyQuickMember = (val: string) => {
    setSelectedMemberNo(val);
    const found = members.find((m) => String(m.memberNo) === val);
    if (found) {
      setMemberName(found.name);
      const count = Math.max(1, selectedMonths.length);
      setAmount(String(calculateMonthlyPayable(found.shares) * count));
    }
  };

  const toggleMonth = (m: number) => {
    const next = selectedMonths.includes(m)
      ? selectedMonths.filter((x) => x !== m)
      : [...selectedMonths, m].sort((a, b) => a - b);
    setSelectedMonths(next);

    if (next.length > 0) {
      setPeriodLabel(
        `${next.map((idx) => BN_MONTHS[idx - 1]).join(", ")} ${toBnDigits(targetYear)}`
      );
      const found = members.find((x) => String(x.memberNo) === selectedMemberNo);
      if (found) {
        setAmount(String(calculateMonthlyPayable(found.shares) * next.length));
      }
    }
  };

  const currentChannel = PAYMENT_CHANNELS[payMethod];

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(currentChannel.number);
      showToast(`নম্বর কপি করা হয়েছে: ${currentChannel.number}`);
    } catch {
      showToast("নম্বরটি সিলেক্ট করে কপি করুন।", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberNo: selectedMemberNo,
          paymentType: payType,
          paymentMethod: payMethod,
          senderNumber,
          trxId,
          amount,
          targetYear,
          targetMonths: selectedMonths,
          periodLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "পেমেন্ট জমা দেওয়া যায়নি");
        return;
      }
      setHistory((prev) => [data.payment, ...prev]);
      setActiveReceipt(data.payment);
      setTrxId("");
      showToast("পেমেন্ট তথ্য সংরক্ষিত ও ডিজিটাল রশিদ তৈরি হয়েছে!");
    } catch {
      setFormError("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FadeIn className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="inline-block text-emeraldMid font-bold text-xs sm:text-sm bg-emeraldLight px-3.5 py-1 rounded-full mb-2">
          স্বচ্ছ লেনদেন
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
          অনলাইন পেমেন্ট ও ডিজিটাল রশিদ
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          শেয়ার তহবিল (প্রতি শেয়ার ৳৫০০) ও কল্যাণ ফান্ড (৳২০) জমা দিয়ে তাৎক্ষণিক
          ডিজিটাল রশিদ সংগ্রহ করুন
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Payment Channel Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-base font-bold text-emeraldDeep mb-4 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-emeraldMid" />
              <span>১. পেমেন্ট মাধ্যম নির্বাচন করুন</span>
            </h2>
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {(["bkash", "nagad", "rocket", "bank"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPayMethod(key)}
                  className={
                    payMethod === key
                      ? "p-3 rounded-xl border-2 border-emeraldDeep bg-emeraldLight text-emeraldDeep font-bold text-sm transition-all"
                      : "p-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:border-emeraldMid transition-all"
                  }
                >
                  {PAYMENT_CHANNELS[key].name}
                </button>
              ))}
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emeraldMid">
                  {currentChannel.label}
                </span>
                <span className="text-[11px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full">
                  অফিশিয়াল
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-200">
                <span className="font-mono font-bold text-base sm:text-lg text-slate-900 select-all">
                  {currentChannel.number}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="inline-flex items-center gap-1 bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>কপি</span>
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {currentChannel.note}
              </p>
            </div>
          </div>
        </div>

        {/* Submission Form (Logged-in only) */}
        <div className="lg:col-span-7">
          {!effectiveUser ? (
            <LoginPromptPanel
              compact
              title="পেমেন্ট জমা দিতে লগইন করুন"
              description="নিরাপত্তার স্বার্থে শুধুমাত্র লগইন করা সদস্যরা নিজের নামে পেমেন্ট রিকোয়েস্ট পাঠাতে পারবেন।"
            />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <h2 className="text-base font-bold text-emeraldDeep mb-1 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emeraldMid" />
                <span>২. লেনদেনের তথ্য জমা দিন</span>
              </h2>

              {effectiveUser.role === "ADMIN" && (
                <div>
                  <label className="block text-xs font-semibold text-emeraldMid mb-1">
                    সদস্য বাছাই করুন (শেয়ার অনুযায়ী টাকার পরিমাণ অটো-হিসাব হবে)
                  </label>
                  <select
                    value={selectedMemberNo}
                    onChange={(e) => applyQuickMember(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emeraldLight/50 text-sm font-medium text-emeraldDeep outline-none focus:border-emeraldMid"
                  >
                    <option value="">-- তালিকা থেকে সদস্য নির্বাচন করুন --</option>
                    {members.map((m) => (
                      <option key={m.memberNo} value={String(m.memberNo)}>
                        নং-{m.memberNoBn} • {m.name} ({m.district}) •{" "}
                        {toBnDigits(m.shares)} শেয়ার
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                    সদস্য নং <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={selectedMemberNo ? `সদস্য নং-${toBnDigits(selectedMemberNo)}` : ""}
                    readOnly
                    placeholder="আপনার সদস্য নং"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                    সদস্যের নাম <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={memberName}
                    readOnly
                    placeholder="সদস্যের নাম"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 outline-none"
                  />
                </div>
              </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  পেমেন্টের ধরন <span className="text-red-500">*</span>
                </label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-emeraldMid outline-none"
                >
                  <option value="মাসিক শেয়ার ও কল্যাণ ফান্ড (উভয়)">
                    মাসিক শেয়ার ও কল্যাণ ফান্ড (উভয়)
                  </option>
                  <option value="মাসিক শেয়ার">মাসিক শেয়ার</option>
                  <option value="কল্যাণ ফান্ড">কল্যাণ ফান্ড</option>
                  <option value="কর্জে হাসানাহ (Qard-e-Hasanah)">
                    কর্জে হাসানাহ (Qard-e-Hasanah)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  বছর <span className="text-red-500">*</span>
                </label>
                <select
                  value={targetYear}
                  onChange={(e) => {
                    const yr = Number.parseInt(e.target.value, 10);
                    setTargetYear(yr);
                    if (selectedMonths.length > 0) {
                      setPeriodLabel(
                        `${selectedMonths.map((i) => BN_MONTHS[i - 1]).join(", ")} ${toBnDigits(yr)}`
                      );
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:border-emeraldMid outline-none"
                >
                  <option value={2026}>২০২৬</option>
                  <option value={2027}>২০২৭ (শর্ত: ২০২৬ পূর্ণ)</option>
                </select>
              </div>
            </div>

            {/* Month Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                কোন কোন মাসের জন্য পরিশোধ করছেন (নির্বাচন করুন):
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {BN_MONTHS.map((mName, idx) => {
                  const mNum = idx + 1;
                  const active = selectedMonths.includes(mNum);
                  return (
                    <button
                      key={mName}
                      type="button"
                      onClick={() => toggleMonth(mNum)}
                      className={
                        active
                          ? "py-1.5 px-2 rounded-lg text-xs font-bold bg-emeraldDeep text-white border border-emeraldDeep transition-colors"
                          : "py-1.5 px-2 rounded-lg text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200 hover:border-emeraldMid transition-colors"
                      }
                    >
                      {mName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মাস / সময়কাল বিবরণ *
                </label>
                <input
                  type="text"
                  required
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  টাকার পরিমাণ (৳) *
                </label>
                <input
                  type="number"
                  required
                  min={20}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="520"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-emeraldDeep focus:border-emeraldMid outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রেরক নম্বর *
                </label>
                <input
                  type="text"
                  required
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                ট্রানজেকশন আইডি (Transaction ID) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={trxId}
                onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                placeholder="যেমন: 8K9L2M4N"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:border-emeraldMid outline-none"
              />
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <Receipt className="w-5 h-5 text-amber-300" />
              <span>
                {submitting
                  ? "জমা হচ্ছে..."
                  : "পেমেন্ট জমা দিন ও ডিজিটাল রশিদ তৈরি করুন"}
              </span>
            </button>
          </form>
          )}
        </div>
      </div>

      {/* Payment History */}
      <div className="mt-10 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
            <History className="w-5 h-5 text-emeraldMid" />
            <span>সাম্প্রতিক জমা ও ডিজিটাল রশিদ</span>
          </h2>
          <span className="text-xs font-bold bg-emeraldLight text-emeraldDeep px-3 py-1 rounded-full">
            {toBnDigits(history.length)}টি এন্ট্রি
          </span>
        </div>

        {!user && history.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-600">
              আপনার পূর্ববর্তী পেমেন্ট ও রশিদগুলো দেখতে পিন দিয়ে লগইন করুন।
            </p>
            <button
              type="button"
              onClick={() => openLoginModal({ mode: "member" })}
              className="bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
            >
              পিন দিয়ে লগইন করুন
            </button>
          </div>
        ) : loadingHistory ? (
          <div className="p-8 text-center text-sm text-slate-500">
            পেমেন্ট তথ্য লোড হচ্ছে...
          </div>
        ) : history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            এখনো কোনো পেমেন্ট জমা দেওয়া হয়নি। উপরের ফর্ম থেকে জমা দিন।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                  <th className="py-3 px-4">রসিদ নং</th>
                  <th className="py-3 px-4">সদস্য</th>
                  <th className="py-3 px-4">মাস ও ধরন</th>
                  <th className="py-3 px-4">পরিমাণ</th>
                  <th className="py-3 px-4">অবস্থা / TrxID</th>
                  <th className="py-3 px-4 text-right">রশিদ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-emeraldLight/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-emeraldDeep whitespace-nowrap">
                      {p.receiptNo}
                      <div className="text-[11px] text-slate-400 font-sans">
                        {new Date(p.createdAt).toLocaleDateString("bn-BD")}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {p.member?.name || memberName}
                      <div className="text-xs text-slate-500">
                        নং-{p.memberNoBn || toBnDigits(p.member?.memberNo || "")}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {p.periodLabel}
                      <div className="text-xs text-slate-500">
                        {p.paymentType}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-emeraldDeep whitespace-nowrap">
                      ৳ {toBnDigits(p.amount)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <span
                        className={`inline-block font-bold px-2 py-0.5 rounded-full mb-1 ${
                          p.status === "VERIFIED"
                            ? "bg-emerald-100 text-emeraldDeep"
                            : p.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status === "VERIFIED"
                          ? "যাচাইকৃত"
                          : p.status === "REJECTED"
                            ? "বাতিল"
                            : "যাচাইকরণ প্রক্রিয়াধীন"}
                      </span>
                      <div className="font-mono font-bold text-slate-800">
                        {p.trxId}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(p)}
                        className="bg-emeraldLight hover:bg-emeraldDeep text-emeraldDeep hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        রশিদ দেখুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReceiptModal
        payment={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />
    </FadeIn>
  );
}
