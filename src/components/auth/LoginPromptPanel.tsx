"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useAppContext } from "@/components/layout/SiteShell";

export function LoginPromptPanel({
  title = "সদস্য লগইন প্রয়োজন",
  description = "সংগঠনের আর্থিক হিসাব ও ভাউচার তথ্য শুধুমাত্র নিবন্ধিত সদস্যদের জন্য সংরক্ষিত।",
  compact = false,
}: {
  title?: string;
  description?: string;
  compact?: boolean;
}) {
  const { openLoginModal } = useAppContext();

  return (
    <div
      className={`bg-white rounded-3xl border border-slate-200 shadow-xs text-center ${
        compact ? "p-6 sm:p-8" : "p-8 sm:p-12 max-w-2xl mx-auto my-10"
      }`}
    >
      <div className="w-12 h-12 rounded-2xl bg-emeraldLight text-emeraldDeep flex items-center justify-center mx-auto mb-3">
        <Lock className="w-6 h-6" />
      </div>
      <h2 className="text-lg sm:text-xl font-bold text-emeraldDeep mb-1.5">
        {title}
      </h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
        {description}
      </p>
      <button
        type="button"
        onClick={() => openLoginModal({ mode: "member" })}
        className="inline-flex items-center justify-center gap-2 bg-emeraldDeep hover:bg-emeraldMid text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors shadow-xs"
      >
        <Lock className="w-4 h-4" />
        <span>সদস্য পিন দিয়ে লগইন করুন</span>
      </button>
    </div>
  );
}
