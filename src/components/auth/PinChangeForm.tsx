"use client";

import React, { useState } from "react";
import { KeyRound, ShieldAlert } from "lucide-react";
import { useAppContext, type AuthUser } from "@/components/layout/SiteShell";

export function PinChangeForm({
  forced = false,
  onCompleted,
}: {
  forced?: boolean;
  onCompleted?: (nextUser: AuthUser) => void;
}) {
  const { showToast, refreshAuth } = useAppContext();
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (newPin !== confirmPin) {
      setErrorMsg("নতুন পিন ও নিশ্চিতকরণ পিন একরকম হয়নি।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPin, newPin, confirmPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "পিন পরিবর্তন করা যায়নি");
        return;
      }

      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      showToast(
        "নতুন পিন সফলভাবে সেট হয়েছে! পূর্বের সকল সেশন বাতিল করা হয়েছে।"
      );
      if (onCompleted && data.user) {
        onCompleted(data.user);
      } else {
        await refreshAuth();
      }
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {forced && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 leading-relaxed">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            আপনি ডিফল্ট অথবা অ্যাডমিনের দেওয়া অস্থায়ী পিন ব্যবহার করছেন। নতুন
            শক্তিশালী পিন সেট না করা পর্যন্ত অন্য কোনো পেজ বা সেবা ব্যবহার করা
            যাবে না।
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1">
        <div className="font-bold text-slate-800">নতুন পিনের নিয়মাবলি:</div>
        <ul className="list-disc pl-4 space-y-0.5">
          <li>কমপক্ষে ৬ অঙ্কের হতে হবে (শুধুমাত্র সংখ্যা)।</li>
          <li>আপনার সদস্য নং বা মোবাইল নম্বরের কোনো অংশ ব্যবহার করা যাবে না।</li>
          <li>ধারাবাহিক বা একই অঙ্ক বারবার ব্যবহার করা যাবে না।</li>
        </ul>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          বর্তমান / অস্থায়ী পিন *
        </label>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          required
          value={currentPin}
          onChange={(e) => setCurrentPin(e.target.value)}
          placeholder="••••"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tracking-widest focus:border-emeraldMid outline-none"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            নতুন পিন (কমপক্ষে ৬ অঙ্ক) *
          </label>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            minLength={6}
            required
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder="••••••"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tracking-widest focus:border-emeraldMid outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            নতুন পিন পুনরায় দিন *
          </label>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            minLength={6}
            required
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            placeholder="••••••"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tracking-widest focus:border-emeraldMid outline-none"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-xs transition-all text-sm inline-flex items-center justify-center gap-2"
      >
        <KeyRound className="w-4 h-4 text-amber-300" />
        <span>{submitting ? "সংরক্ষণ হচ্ছে..." : "নতুন পিন সংরক্ষণ করুন"}</span>
      </button>
    </form>
  );
}
