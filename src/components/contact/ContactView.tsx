"use client";

import React, { useState } from "react";
import {
  Calculator,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { FadeIn, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { useAppContext } from "@/components/layout/SiteShell";
import type { SiteSettingsMap } from "@/lib/cms";

export function ContactView({ settings }: { settings: SiteSettingsMap }) {
  const { showToast } = useAppContext();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "বার্তা পাঠানো যায়নি");
        return;
      }
      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setMessage("");
      showToast("আপনার বার্তাটি সফলভাবে সংগঠনের দপ্তরে পাঠানো হয়েছে!");
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div>
        <span className="inline-block text-emeraldMid font-bold text-xs sm:text-sm bg-emeraldLight px-3.5 py-1 rounded-full mb-2">
          দাপ্তরিক যোগাযোগ
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
          যোগাযোগ ও পরামর্শ কেন্দ্র
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          আল-আমানাহ পরিষদ বাংলাদেশের দপ্তরে সরাসরি কথা বলুন অথবা বার্তা পাঠান
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Official Channels */}
        <ScrollReveal direction="left" className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <h2 className="text-lg font-bold text-emeraldDeep">
              অফিশিয়াল যোগাযোগের ঠিকানা
            </h2>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  অস্থায়ী কার্যালয়
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {settings.contact_address}
                </div>
                {settings.contact_map_url && (
                  <a
                    href={settings.contact_map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-emeraldMid hover:underline mt-1"
                  >
                    <span>Google Maps-এ দেখুন</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  সাধারণ ও অনলাইন পেমেন্ট নম্বর
                </div>
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="text-sm font-bold text-emeraldDeep hover:underline block mt-0.5"
                >
                  {settings.contact_phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-goldAccent flex items-center justify-center shrink-0">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  হিসাব ও ক্যাশিয়ার যোগাযোগ
                </div>
                <a
                  href={`tel:${settings.contact_accounts_phone}`}
                  className="text-sm font-bold text-slate-900 hover:underline block mt-0.5"
                >
                  {settings.contact_accounts_phone}
                </a>
              </div>
            </div>

            {settings.contact_email && (
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    অফিশিয়াল ইমেইল
                  </div>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="text-sm font-bold text-emeraldDeep hover:underline block mt-0.5"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              </div>
            )}

            {(settings.contact_whatsapp || settings.contact_facebook) && (
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                {settings.contact_whatsapp && (
                  <a
                    href={
                      settings.contact_whatsapp.startsWith("http")
                        ? settings.contact_whatsapp
                        : `https://wa.me/${settings.contact_whatsapp.replace(/\D/g, "")}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-emeraldLight text-emeraldDeep text-xs font-bold px-3.5 py-2 rounded-xl hover:bg-emeraldDeep hover:text-white transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {settings.contact_facebook && (
                  <a
                    href={settings.contact_facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Facebook পেজ</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="bg-emeraldLight/70 border border-emerald-200 rounded-2xl p-5 text-xs text-emeraldDeep leading-relaxed">
            <strong>সাধারণ সভার সময়সূচি:</strong> শূরা সদস্যদের মাসিক সভা
            প্রতি ইংরেজি মাসের প্রথম শুক্রবার এশার নামাজের পর অনুষ্ঠিত হয়।
          </div>
        </ScrollReveal>

        {/* Contact Form */}
        <ScrollReveal direction="right" delay={0.08} className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-emeraldDeep mb-4">
              সরাসরি বার্তা বা পরামর্শ পাঠান
            </h2>

            {submitted && (
              <div className="mb-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-sm text-emeraldDeep">
                <CheckCircle2 className="w-5 h-5 text-emeraldMid shrink-0 mt-0.5" />
                <div>
                  <strong>ধন্যবাদ!</strong> আপনার বার্তাটি সংরক্ষিত হয়েছে।
                  দায়িত্বশীলগণ দ্রুত আপনার নম্বরে যোগাযোগ করবেন।
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    আপনার নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="পূর্ণ নাম লিখুন"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ইমেইল (ঐচ্ছিক)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বিষয় *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="যেমন: সদস্যপদ / হিসাব / পরামর্শ"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বিস্তারিত বার্তা *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="আপনার প্রশ্ন বা পরামর্শ বিস্তারিত লিখুন..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                />
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Send className="w-4 h-4 text-amber-300" />
                <span>{submitting ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}</span>
              </button>
            </form>
          </div>
        </ScrollReveal>
      </div>
    </FadeIn>
  );
}
