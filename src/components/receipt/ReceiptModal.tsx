"use client";

import React from "react";
import Image from "next/image";
import { Printer } from "lucide-react";
import { ModalShell } from "@/components/ui/MotionPrimitives";
import { PAYMENT_CHANNELS } from "@/lib/domain";
import { toBnDigits } from "@/lib/bengali";

export interface PaymentReceiptData {
  id: number;
  receiptNo: string;
  memberNoBn?: string;
  member?: { memberNo: number; name: string };
  paymentType: string;
  paymentMethod: string;
  senderNumber: string;
  trxId: string;
  amount: number;
  periodLabel: string;
  status: string;
  rejectionReason?: string | null;
  createdAt: string | Date;
}

export function ReceiptModal({
  payment,
  onClose,
}: {
  payment: PaymentReceiptData | null;
  onClose: () => void;
}) {
  if (!payment) return null;

  const channelName =
    PAYMENT_CHANNELS[payment.paymentMethod as keyof typeof PAYMENT_CHANNELS]
      ?.name || payment.paymentMethod;

  const formattedDate = new Date(payment.createdAt).toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statusMeta =
    payment.status === "VERIFIED"
      ? {
          label: "যাচাইকৃত (Verified)",
          cls: "bg-emerald-100 text-emeraldDeep border-emerald-300",
          dot: "bg-emerald-500",
        }
      : payment.status === "REJECTED"
        ? {
            label: "বাতিলকৃত (Rejected)",
            cls: "bg-red-100 text-red-700 border-red-300",
            dot: "bg-red-500",
          }
        : {
            label: "যাচাইকরণ প্রক্রিয়াধীন (Pending Verification)",
            cls: "bg-amber-100 text-amber-800 border-amber-300",
            dot: "bg-amber-500",
          };

  const handlePrint = () => {
    document.body.classList.add("printing-receipt");
    window.print();
    setTimeout(() => document.body.classList.remove("printing-receipt"), 400);
  };

  return (
    <ModalShell
      open={Boolean(payment)}
      onClose={onClose}
      title="দাপ্তরিক ডিজিটাল রশিদ"
      maxWidth="max-w-md"
    >
      <div id="receipt-printable-area">
        <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
          <div className="logo-print-preserve w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-emeraldDeep to-emeraldMid shadow-md border-2 border-goldWarm/60 mx-auto mb-2.5 p-1.5 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="আল-আমানাহ পরিষদ লোগো"
              width={56}
              height={56}
              className="object-contain"
            />
          </div>
          <h3 className="text-lg font-bold text-emeraldDeep">
            আল-আমানাহ পরিষদ বাংলাদেশ
          </h3>
          <p className="text-xs text-slate-500">
            দাপ্তরিক ডিজিটাল রশিদ (Receipt) • নন্দীপাড়া, বাসাবো, ঢাকা
          </p>
          <div
            className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${statusMeta.cls}`}
          >
            <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
            <span>{statusMeta.label}</span>
          </div>
        </div>

        <div className="space-y-2.5 text-sm mb-4">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">রসিদ নং:</span>
            <span className="font-bold font-mono text-slate-900">
              {payment.receiptNo}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">তারিখ:</span>
            <span className="font-medium text-slate-800">{formattedDate}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">সদস্য আইডি:</span>
            <span className="font-bold text-emeraldDeep">
              সদস্য নং-{payment.memberNoBn || toBnDigits(payment.member?.memberNo || "")}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">সদস্যের নাম:</span>
            <span className="font-bold text-slate-800 text-right">
              {payment.member?.name || "সদস্য"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">পেমেন্টের ধরন:</span>
            <span className="font-medium text-slate-800 text-right">
              {payment.paymentType}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">মাস / সময়কাল:</span>
            <span className="font-medium text-slate-800 text-right">
              {payment.periodLabel}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">মাধ্যম ও প্রেরক:</span>
            <span className="font-medium text-slate-800 text-right">
              {channelName} ({payment.senderNumber})
            </span>
          </div>
          <div className="flex justify-between gap-2 items-center">
            <span className="text-slate-500">ট্রানজেকশন আইডি:</span>
            <span className="font-bold font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-900">
              {payment.trxId}
            </span>
          </div>
          <div className="pt-3 mt-2 border-t border-dashed border-slate-300 flex justify-between items-center">
            <span className="font-bold text-slate-700">মোট পরিশোধিত:</span>
            <span className="font-bold text-2xl text-emeraldDeep">
              ৳ {toBnDigits(payment.amount)}
            </span>
          </div>
        </div>

        {payment.rejectionReason && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
            <strong>বাতিলের কারণ:</strong> {payment.rejectionReason}
          </div>
        )}

        <p className="text-[11px] text-slate-500 text-center bg-slate-50 p-2.5 rounded-xl mb-5">
          গঠনতন্ত্রের লেনদেন নীতি অনুযায়ী সংগঠনের সকল আয় দাপ্তরিক রশিদের
          (Receipt) মাধ্যমে সংরক্ষণ করা হয়।
        </p>

        <div className="no-print flex gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>প্রিন্ট / PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl transition-colors text-sm"
          >
            বন্ধ
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
