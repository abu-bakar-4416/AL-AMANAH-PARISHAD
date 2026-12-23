"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  Lock,
  Search,
} from "lucide-react";
import { FadeIn, ModalShell } from "@/components/ui/MotionPrimitives";
import { toBnDigits, toEnDigits } from "@/lib/bengali";
import { DividendCategory, getDividendCategory, getDividendMeta } from "@/lib/domain";
import { useAppContext } from "@/components/layout/SiteShell";
import {
  FullMemberProfile,
  MemberProfileModal,
} from "@/components/committee/MemberProfileModal";

export interface NoticeItem {
  id: number;
  category: string;
  publishedDateLabel: string;
  title: string;
  body: string;
  isPinned: boolean;
}

export interface DirectoryMember {
  id: number;
  memberNo: number;
  memberNoBn: string;
  name: string;
  district: string;
  shares: number;
  paidCount: number;
  category: DividendCategory;
}

export function NoticesView({
  initialNotices,
  initialDirectory,
  counts,
}: {
  initialNotices: NoticeItem[];
  initialDirectory: DirectoryMember[];
  counts: { cat1: number; cat2: number; cat3: number };
}) {
  const { user, openLoginModal, showToast } = useAppContext();
  const [noticeCategory, setNoticeCategory] = useState<string>("সব");
  const [noticeQuery, setNoticeQuery] = useState("");
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);

  const [activeMemberCat, setActiveMemberCat] =
    useState<DividendCategory>("cat3");
  const [catQuery, setCatQuery] = useState("");
  const [adminMembers, setAdminMembers] =
    useState<DirectoryMember[]>(initialDirectory);
  const [profileModalData, setProfileModalData] =
    useState<FullMemberProfile | null>(null);

  const isAdmin = user?.role === "ADMIN";

  const filteredNotices = useMemo(() => {
    const q = noticeQuery.trim().toLowerCase();
    return initialNotices.filter(
      (n) =>
        (noticeCategory === "সব" || n.category === noticeCategory) &&
        (!q ||
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q))
    );
  }, [initialNotices, noticeCategory, noticeQuery]);

  const filteredCategoryMembers = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    const qEn = toEnDigits(q);
    return adminMembers.filter(
      (m) =>
        m.category === activeMemberCat &&
        (!q ||
          m.name.toLowerCase().includes(q) ||
          m.memberNoBn.includes(q) ||
          String(m.memberNo).includes(qEn) ||
          m.district.toLowerCase().includes(q))
    );
  }, [adminMembers, activeMemberCat, catQuery]);

  const openMemberFromAdmin = async (memberNo: number) => {
    try {
      const res = await fetch(`/api/members/${memberNo}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "তথ্য লোড করা যায়নি", "error");
        return;
      }
      setProfileModalData(data.profile);
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  return (
    <FadeIn className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-emeraldMid font-bold text-xs sm:text-sm bg-emeraldLight px-3.5 py-1 rounded-full mb-2">
            দাপ্তরিক বিজ্ঞপ্তি
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
            নোটিশ বোর্ড
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            সংগঠনের সকল সিদ্ধান্ত, সভা ও গুরুত্বপূর্ণ ঘোষণা
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={noticeQuery}
            onChange={(e) => setNoticeQuery(e.target.value)}
            placeholder="নোটিশ খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:border-emeraldMid outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["সব", "জরুরি", "সভা", "সাধারণ"].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setNoticeCategory(cat)}
            className={
              noticeCategory === cat
                ? "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emeraldDeep text-white transition-all"
                : "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-emeraldMid transition-all"
            }
          >
            {cat === "সব" ? "সব নোটিশ" : cat}
          </button>
        ))}
      </div>

      {/* Notices List */}
      <div className="space-y-4">
        {filteredNotices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            কোনো নোটিশ পাওয়া যায়নি।
          </div>
        ) : (
          filteredNotices.map((n) => {
            const catClass =
              n.category === "জরুরি"
                ? "bg-red-100 text-red-700"
                : n.category === "সভা"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emeraldLight text-emeraldDeep";
            return (
              <div
                key={n.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg ${catClass}`}
                    >
                      {n.category}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {n.publishedDateLabel}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    {n.title}
                  </h2>
                  <p className="text-sm text-slate-600">{n.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNotice(n)}
                  className="shrink-0 self-start sm:self-center px-4 py-2 rounded-xl bg-emeraldLight hover:bg-emeraldDeep text-emeraldDeep hover:text-white font-semibold text-xs sm:text-sm transition-colors"
                >
                  বিস্তারিত
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Annual Dividend Categories */}
      <div
        id="categories"
        className="mt-12 pt-8 border-t border-slate-200 space-y-5"
      >
        <div>
          <span className="inline-block text-goldAccent font-bold text-xs sm:text-sm bg-amber-50 px-3.5 py-1 rounded-full mb-2">
            ২০ নভেম্বর ২০২৬ • সিদ্ধান্ত ২
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-emeraldDeep">
            বার্ষিক লভ্যাংশ নীতিমালা ও ৩ ক্যাটাগরির তালিকা
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            সঞ্চয় প্রদানের নিয়মিততার ভিত্তিতে সদস্যদের ৩টি ক্যাটাগরি ও লভ্যাংশের
            শর্তাবলি
          </p>
        </div>

        <div className="bg-gradient-to-r from-emeraldLight via-white to-amber-50/70 rounded-2xl border border-emeraldMid/30 p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emeraldDeep text-amber-300 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-emeraldDeep">
                  ২০ নভেম্বর ২০২৬ শূরা সভায় গৃহীত বার্ষিক লভ্যাংশ প্রদান নীতিমালা
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  আগামী ৫ বছর লভ্যাংশ বণ্টন না করে ব্যবসায় পুনর্বিনিয়োগ করা হবে
                  এবং প্রতি বছর সম্ভাব্য লভ্যাংশ প্রতিবেদন দেওয়া হবে।
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPolicyOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emeraldDeep bg-white hover:bg-emeraldLight border border-emeraldMid/30 px-3.5 py-2 rounded-xl transition-colors shrink-0 self-start sm:self-center"
            >
              <span>সিদ্ধান্তের বিস্তারিত দেখুন</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${policyOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          {policyOpen && (
            <div className="mt-4 pt-4 border-t border-emeraldMid/20 grid md:grid-cols-3 gap-3 text-xs leading-relaxed">
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5">
                <div className="font-bold text-emeraldDeep mb-1">
                  ক্যাটাগরি ৩: ৮–১২ মাস (লভ্যাংশ পাবেন)
                </div>
                <p className="text-slate-700">
                  ইতোমধ্যে ৮ থেকে ১২ মাস সঞ্চয় প্রদানকারী সদস্যরা কোনো অতিরিক্ত
                  শর্ত ছাড়াই চলতি বছরের লভ্যাংশ পাওয়ার জন্য নিশ্চিতভাবে যোগ্য।
                </p>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5">
                <div className="font-bold text-amber-900 mb-1">
                  ক্যাটাগরি ২: ১–৭ মাস (১৫ ডিসেম্বরের শর্ত)
                </div>
                <p className="text-slate-700">
                  আগামী ১৫ ডিসেম্বরের মধ্যে মোট ৮ মাসের সঞ্চয় পূর্ণ করলে চলতি
                  বছরের লভ্যাংশ পাবেন; ২০২৬-এর ১২ মাস পরিশোধের পরই ২০২৭-এর সঞ্চয়
                  নেওয়া হবে।
                </p>
              </div>
              <div className="bg-red-50/80 border border-red-200 rounded-xl p-3.5">
                <div className="font-bold text-red-800 mb-1">
                  ক্যাটাগরি ১: ০ মাস (লভ্যাংশ পাবেন না)
                </div>
                <p className="text-slate-700">
                  চলতি বছরে কোনো সঞ্চয় জমা না দেওয়ায় এ বছরের লভ্যাংশ পাবেন না;
                  তবে তাঁর জমাকৃত মূল সঞ্চয় বহাল থাকবে।
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3 Category Summary Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setActiveMemberCat("cat3")}
            className={`text-left p-4 rounded-2xl transition-all ${
              activeMemberCat === "cat3"
                ? "border-2 border-emeraldMid bg-emeraldLight text-emeraldDeep shadow-md"
                : "border border-emerald-200 bg-white hover:border-emeraldMid text-slate-800 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-emeraldMid">
                ক্যাটাগরি ৩ (৮–১২ মাস)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="text-xl font-bold text-emeraldDeep">
              {toBnDigits(counts.cat3)} জন
            </div>
            <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
              লভ্যাংশ পাবেন (নিশ্চিত)
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveMemberCat("cat2")}
            className={`text-left p-4 rounded-2xl transition-all ${
              activeMemberCat === "cat2"
                ? "border-2 border-amber-500 bg-amber-50 text-amber-900 shadow-md"
                : "border border-amber-200 bg-white hover:border-amber-500 text-slate-800 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-amber-700">
                ক্যাটাগরি ২ (১–৭ মাস)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            </div>
            <div className="text-xl font-bold text-amber-900">
              {toBnDigits(counts.cat2)} জন
            </div>
            <div className="text-[11px] text-amber-700 font-medium mt-0.5">
              ১৫ ডিসেম্বরে ৮ মাস শর্ত
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveMemberCat("cat1")}
            className={`text-left p-4 rounded-2xl transition-all ${
              activeMemberCat === "cat1"
                ? "border-2 border-red-500 bg-red-50 text-red-900 shadow-md"
                : "border border-red-200 bg-white hover:border-red-500 text-slate-800 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-red-700">
                ক্যাটাগরি ১ (০ মাস)
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            </div>
            <div className="text-xl font-bold text-red-800">
              {toBnDigits(counts.cat1)} জন
            </div>
            <div className="text-[11px] text-red-600 font-medium mt-0.5">
              লভ্যাংশ পাবেন না
            </div>
          </button>
        </div>

        {/* Privacy-Gated Member Category Table */}
        {!isAdmin ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-emeraldLight text-emeraldDeep flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-emeraldDeep">
                  সদস্যদের ব্যক্তিগত লভ্যাংশের তথ্য গোপন ও সুরক্ষিত
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  গোপনীয়তা রক্ষার্থে কারো নাম ও হিসাব এখানে উন্মুক্ত রাখা হয়নি।
                  আপনার নিজস্ব অবস্থা দেখতে পিন দিয়ে লগইন করুন।
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/dashboard"
                className="bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
              >
                নিজের পিন দিয়ে দেখুন
              </Link>
              <button
                type="button"
                onClick={() => openLoginModal({ mode: "admin" })}
                className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors"
              >
                অ্যাডমিন আনলক
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catQuery}
                  onChange={(e) => setCatQuery(e.target.value)}
                  placeholder="এই ক্যাটাগরিতে নাম বা সদস্য নং খুঁজুন..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-emeraldDeep bg-emeraldLight px-3 py-1.5 rounded-xl">
                  অ্যাডমিন মোড সক্রিয়
                </span>
                <div className="text-xs sm:text-sm font-semibold text-emeraldDeep bg-emeraldLight px-3.5 py-1.5 rounded-xl">
                  প্রদর্শিত: {toBnDigits(filteredCategoryMembers.length)} জন
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-emeraldDeep text-white text-xs sm:text-sm">
                      <th className="py-3.5 px-4 font-semibold">সদস্য নং</th>
                      <th className="py-3.5 px-4 font-semibold">
                        সদস্যের নাম ও ঠিকানা
                      </th>
                      <th className="py-3.5 px-4 font-semibold">
                        পরিশোধ / বকেয়া
                      </th>
                      <th className="py-3.5 px-4 font-semibold">
                        ক্যাটাগরি ও লভ্যাংশ
                      </th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        প্রোফাইল
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredCategoryMembers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          এই ক্যাটাগরিতে কোনো সদস্য পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      filteredCategoryMembers.map((m) => {
                        const meta = getDividendMeta(m.category);
                        const due = Math.max(0, 12 - m.paidCount);
                        return (
                          <tr
                            key={m.id}
                            onClick={() => openMemberFromAdmin(m.memberNo)}
                            className="cursor-pointer hover:bg-emeraldLight/50 transition-colors group"
                          >
                            <td className="py-3.5 px-4 font-mono font-bold text-emeraldDeep whitespace-nowrap">
                              নং-{m.memberNoBn}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900 group-hover:text-emeraldDeep">
                                {m.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {m.district} • {toBnDigits(m.shares)} শেয়ার
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-bold text-emeraldDeep">
                                {toBnDigits(m.paidCount)} মাস
                              </span>{" "}
                              <span className="text-slate-400">/</span>{" "}
                              <span
                                className={`text-xs font-semibold ${due > 0 ? "text-red-600" : "text-emeraldMid"}`}
                              >
                                বকেয়া {toBnDigits(due)} মাস
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap border ${
                                  m.category === "cat3"
                                    ? "bg-emeraldLight text-emeraldDeep border-emerald-200"
                                    : m.category === "cat2"
                                      ? "bg-amber-100 text-amber-800 border-amber-200"
                                      : "bg-red-100 text-red-700 border-red-200"
                                }`}
                              >
                                {meta.shortLabel}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emeraldDeep bg-emeraldLight group-hover:bg-emeraldDeep group-hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                                <span>প্রোফাইল</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notice Detail Modal */}
      <ModalShell
        open={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title}
      >
        {selectedNotice && (
          <div>
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 bg-emeraldLight text-emeraldDeep">
              {selectedNotice.category}
            </span>
            <h3 className="text-xl font-bold text-emeraldDeep mb-2">
              {selectedNotice.title}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              প্রকাশের তারিখ: {selectedNotice.publishedDateLabel}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed mb-6">
              {selectedNotice.body}
            </p>
            <button
              type="button"
              onClick={() => setSelectedNotice(null)}
              className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              বন্ধ করুন
            </button>
          </div>
        )}
      </ModalShell>

      <MemberProfileModal
        profile={profileModalData}
        onClose={() => setProfileModalData(null)}
        onUpdated={(updated) => {
          setProfileModalData(updated);
          setAdminMembers((prev) =>
            prev.map((m) =>
              m.memberNo === updated.memberNo
                ? {
                    ...m,
                    shares: updated.shares,
                    paidCount: updated.paidCount,
                    category: getDividendCategory(updated.paidCount),
                  }
                : m
            )
          );
        }}
      />
    </FadeIn>
  );
}
