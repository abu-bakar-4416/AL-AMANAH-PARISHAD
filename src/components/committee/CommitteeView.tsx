"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Download,
  Lock,
  MousePointerClick,
  Phone,
  Search,
  ShieldCheck,
  Unlock,
  UserPlus,
  Users,
} from "lucide-react";
import { FadeIn, ModalShell } from "@/components/ui/MotionPrimitives";
import { toBnDigits, toEnDigits } from "@/lib/bengali";
import { getDividendCategory } from "@/lib/domain";
import { useAppContext } from "@/components/layout/SiteShell";
import {
  FullMemberProfile,
  MemberProfileModal,
} from "@/components/committee/MemberProfileModal";

export interface CommitteeItem {
  id: number;
  name: string;
  role: string;
  committeeType: string;
  tag: string;
  district: string;
  phone: string;
}

export interface DirectoryItem {
  id: number;
  memberNo: number;
  memberNoBn: string;
  name: string;
  district: string;
  shares: number;
  paidCount: number;
}

export function CommitteeView({
  coreCommittee,
  shuraCommittee,
  welfareCommittee = [],
  initialLoggedIn = false,
  initialDirectory,
}: {
  coreCommittee: CommitteeItem[];
  shuraCommittee: CommitteeItem[];
  welfareCommittee?: CommitteeItem[];
  initialLoggedIn?: boolean;
  initialDirectory: DirectoryItem[];
}) {
  const searchParams = useSearchParams();
  const { user, loadingAuth, openLoginModal, logout, showToast } = useAppContext();
  const isLoggedIn = Boolean(user) || (loadingAuth && initialLoggedIn);

  const initialTab =
    searchParams.get("tab") === "members"
      ? "members"
      : searchParams.get("tab") === "shura"
        ? "shura"
        : "core";

  const [subtab, setSubtab] = useState<"core" | "shura" | "members">(initialTab);
  const [members, setMembers] = useState<DirectoryItem[]>(initialDirectory);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProfile, setActiveProfile] = useState<FullMemberProfile | null>(
    null
  );

  // Add Member Modal (Admin only)
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDistrict, setNewDistrict] = useState("ঢাকা");
  const [newPhone, setNewPhone] = useState("");
  const [newShares, setNewShares] = useState(1);
  const [newPaidMonths, setNewPaidMonths] = useState(0);
  const [addingMember, setAddingMember] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "members") setSubtab("members");
  }, [searchParams]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qEn = toEnDigits(q);
    return members.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.memberNoBn.includes(q) ||
        String(m.memberNo).includes(qEn) ||
        m.district.toLowerCase().includes(q)
    );
  }, [members, searchQuery]);

  const fetchAndOpenProfile = async (memberNo: number) => {
    try {
      const res = await fetch(`/api/members/${memberNo}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const err = await res.json();
        showToast(err.error || "প্রোফাইল খুলতে পিন দিন", "error");
        return;
      }
      const data = await res.json();
      setActiveProfile(data.profile);
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleMemberRowClick = (m: DirectoryItem) => {
    if (user && (isAdmin || user.memberNo === m.memberNo)) {
      fetchAndOpenProfile(m.memberNo);
      return;
    }
    openLoginModal({
      mode: "member",
      memberNo: m.memberNo,
      memberName: m.name,
      onSuccess: () => {
        fetchAndOpenProfile(m.memberNo);
      },
    });
  };

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingMember(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          district: newDistrict,
          phone: newPhone,
          shares: newShares,
          paidMonthsCount: newPaidMonths,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "সদস্য যুক্ত করা যায়নি", "error");
        return;
      }
      setMembers((prev) => [
        ...prev,
        {
          id: data.member.id,
          memberNo: data.member.memberNo,
          memberNoBn: data.member.memberNoBn,
          name: data.member.name,
          district: data.member.district,
          shares: data.member.shares,
          paidCount: data.member.paidCount,
        },
      ]);
      setAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewShares(1);
      setNewPaidMonths(0);
      setSubtab("members");
      showToast(
        `নতুন সদস্য (নং-${data.member.memberNoBn}) সফলভাবে তালিকায় যুক্ত হয়েছে!`
      );
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setAddingMember(false);
    }
  };

  const cardsList = subtab === "core" ? coreCommittee : shuraCommittee;

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-block text-emeraldMid font-bold text-xs sm:text-sm bg-emeraldLight px-3.5 py-1 rounded-full mb-2">
            ২০ নভে. ২০২৬ পুনর্গঠিত পর্ষদ
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
            কমিটি ও সদস্যবৃন্দ
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            পুনর্গঠিত কার্যনির্বাহী কমিটি, কল্যাণ ফান্ড উপকমিটি, মজলিসে শূরা এবং
            সদস্যদের প্রোফাইল
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors text-sm"
              >
                <Lock className="w-4 h-4" />
                <span>অ্যাডমিন লক করুন</span>
              </button>
              <a
                href="/api/export?format=csv"
                className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 hover:border-emeraldMid text-slate-700 font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors text-sm"
              >
                <Download className="w-4 h-4 text-emeraldMid" />
                <span>CSV ডাউনলোড</span>
              </a>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center justify-center gap-2 bg-emeraldDeep hover:bg-emeraldMid text-white font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors text-sm"
              >
                <UserPlus className="w-4 h-4 text-amber-300" />
                <span>+ নতুন সদস্য</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal({ mode: "admin" })}
              className="inline-flex items-center justify-center gap-2 bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors text-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>অ্যাডমিন আনলক</span>
            </button>
          )}
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex flex-wrap gap-2 mb-8 bg-white p-1.5 rounded-2xl border border-slate-200 inline-flex shadow-xs">
        <button
          type="button"
          onClick={() => setSubtab("core")}
          className={
            subtab === "core"
              ? "px-5 py-2.5 rounded-xl text-sm font-bold transition-all bg-emeraldDeep text-white shadow-xs"
              : "px-5 py-2.5 rounded-xl text-sm font-bold transition-all text-slate-600 hover:text-emeraldDeep"
          }
        >
          পুনর্গঠিত কমিটি ({toBnDigits(coreCommittee.length)} জন)
        </button>
        <button
          type="button"
          onClick={() => setSubtab("shura")}
          className={
            subtab === "shura"
              ? "px-5 py-2.5 rounded-xl text-sm font-bold transition-all bg-emeraldDeep text-white shadow-xs"
              : "px-5 py-2.5 rounded-xl text-sm font-bold transition-all text-slate-600 hover:text-emeraldDeep"
          }
        >
          মজলিসে শূরা ({toBnDigits(shuraCommittee.length)} জন)
        </button>
        <button
          type="button"
          onClick={() => setSubtab("members")}
          className={
            subtab === "members"
              ? "px-5 py-2.5 rounded-xl text-sm font-bold transition-all bg-emeraldDeep text-white shadow-xs"
              : "px-5 py-2.5 rounded-xl text-sm font-bold transition-all text-slate-600 hover:text-emeraldDeep"
          }
        >
          সদস্য তালিকা ({toBnDigits(members.length)} জন)
        </button>
      </div>

      {subtab !== "members" ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cardsList.map((c, idx) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emeraldDeep to-emeraldMid text-amber-300 flex items-center justify-center font-bold text-lg shrink-0 shadow-xs">
                    {toBnDigits(idx + 1)}
                  </div>
                  <div>
                    <span className="inline-block text-[11px] font-bold text-goldAccent bg-amber-50 px-2.5 py-0.5 rounded-full mb-1">
                      {c.tag}
                    </span>
                    <h2 className="text-base font-bold text-slate-900 leading-snug">
                      {c.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-emeraldMid font-medium">
                      {c.role}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs text-slate-500">
                  <span>{c.district}</span>
                  {c.phone ? (
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1 font-bold text-emeraldDeep bg-emeraldLight hover:bg-emeraldDeep hover:text-white px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <Phone className="w-3 h-3" />
                      {toBnDigits(c.phone)}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openLoginModal({ mode: "member" })}
                      className="inline-flex items-center gap-1 font-semibold text-emeraldMid bg-slate-100 hover:bg-emeraldLight px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <Lock className="w-3 h-3" />
                      <span>সদস্য লগইনে নম্বর</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Welfare Fund Subcommittee */}
          <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich rounded-3xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-amber-300/35">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                সিদ্ধান্ত ৩ • পৃথক উপকমিটি
              </span>
              <h3 className="text-xl font-bold mt-0.5">কল্যাণ ফান্ড উপকমিটি</h3>
              {isLoggedIn && welfareCommittee.length > 0 ? (
                <p className="text-sm text-emerald-100 mt-1">
                  খাত: শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণ (ব্যবসায় ব্যবহার নিষিদ্ধ)।{" "}
                  {welfareCommittee
                    .map((w) => `${w.role}: ${w.name} (${toBnDigits(w.phone)})`)
                    .join(" • ")}
                </p>
              ) : (
                <p className="text-sm text-emerald-100 mt-1">
                  খাত: শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণ (ব্যবসায় ব্যবহার নিষিদ্ধ)।
                  উপকমিটির দায়িত্বশীলদের মোবাইল নম্বর দেখতে সদস্য পিন দিয়ে লগইন করুন।
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {isLoggedIn && welfareCommittee.length > 0 ? (
                welfareCommittee.map((w, i) => (
                  <a
                    key={w.id}
                    href={`tel:${w.phone}`}
                    className={
                      i === 0
                        ? "inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
                        : "inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors"
                    }
                  >
                    <Phone className="w-3.5 h-3.5" /> {w.name}
                  </a>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => openLoginModal({ mode: "member" })}
                  className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" /> নম্বর দেখতে লগইন করুন
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-gradient-to-r from-emeraldDeep to-emeraldRich text-white rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-amber-300/40 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <div className="text-xs font-medium text-emerald-100">
                  সর্বমোট নিবন্ধিত সদস্য তালিকা
                </div>
                <div className="text-2xl font-bold">
                  {toBnDigits(members.length)} জন সদস্য
                </div>
              </div>
            </div>
            <Link
              href="/notices#categories"
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors self-start sm:self-center"
            >
              <Bell className="w-4 h-4 text-amber-300" />
              <span>লভ্যাংশের ৩ ক্যাটাগরি নোটিশে দেখুন</span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম, সদস্য নং বা জেলা দিয়ে খুঁজুন..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emeraldMid outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-xl">
                <MousePointerClick className="w-3.5 h-3.5 text-emeraldMid" />
                <span>নিজের প্রোফাইল দেখতে নামের ওপর চাপ দিয়ে পিন দিন</span>
              </span>
              <div className="text-xs sm:text-sm font-semibold text-emeraldDeep bg-emeraldLight px-3.5 py-1.5 rounded-xl">
                প্রদর্শিত: {toBnDigits(filteredMembers.length)} জন
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emeraldDeep text-white text-xs sm:text-sm">
                    <th className="py-3.5 px-4 font-semibold">সদস্য নং</th>
                    <th className="py-3.5 px-4 font-semibold">সদস্যের নাম</th>
                    <th className="py-3.5 px-4 font-semibold">জেলা</th>
                    <th className="py-3.5 px-4 font-semibold">সুরক্ষা অবস্থা</th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      প্রোফাইল
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 text-center text-slate-500"
                      >
                        কোনো সদস্য পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((m) => {
                      const canView =
                        user && (isAdmin || user.memberNo === m.memberNo);
                      return (
                        <tr
                          key={m.id}
                          onClick={() => handleMemberRowClick(m)}
                          className="cursor-pointer hover:bg-emeraldLight/50 transition-colors group"
                        >
                          <td className="py-3.5 px-4 font-mono font-bold text-emeraldDeep whitespace-nowrap">
                            নং-{m.memberNoBn}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 group-hover:text-emeraldDeep whitespace-nowrap">
                            {m.name}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {m.district}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {canView ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emeraldDeep bg-emeraldLight px-2.5 py-1 rounded-full">
                                <Unlock className="w-3 h-3" />
                                {toBnDigits(m.paidCount)}/১২ মাস •{" "}
                                {toBnDigits(m.shares)} শেয়ার
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                                <Lock className="w-3 h-3 text-amber-600" />
                                পিন দিয়ে সুরক্ষিত
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emeraldDeep bg-emeraldLight group-hover:bg-emeraldDeep group-hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                              <span>
                                {canView ? "প্রোফাইল দেখুন" : "পিন দিয়ে দেখুন"}
                              </span>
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

      {/* Add Member Modal */}
      <ModalShell
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="নতুন সদস্য এন্ট্রি"
        maxWidth="max-w-md"
      >
        <h3 className="text-lg font-bold text-emeraldDeep mb-4">
          নতুন সদস্য এন্ট্রি
        </h3>
        <form onSubmit={handleAddMemberSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              সদস্যের নাম *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="পূর্ণ নাম লিখুন"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ঠিকানা / জেলা
              </label>
              <input
                type="text"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                মোবাইল নম্বর
              </label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="০১XXXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                শেয়ার সংখ্যা
              </label>
              <input
                type="number"
                min={1}
                value={newShares}
                onChange={(e) =>
                  setNewShares(
                    Math.max(1, Number.parseInt(e.target.value || "1", 10) || 1)
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                পরিশোধকৃত মাস (০–১২)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={newPaidMonths}
                onChange={(e) =>
                  setNewPaidMonths(
                    Math.min(
                      12,
                      Math.max(0, Number.parseInt(e.target.value || "0", 10) || 0)
                    )
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={addingMember}
            className="w-full bg-emeraldDeep hover:bg-emeraldMid disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
          >
            {addingMember ? "সংরক্ষণ হচ্ছে..." : "তালিকায় যুক্ত করুন"}
          </button>
        </form>
      </ModalShell>

      <MemberProfileModal
        profile={activeProfile}
        onClose={() => setActiveProfile(null)}
        onUpdated={(updated) => {
          setActiveProfile(updated);
          setMembers((prev) =>
            prev.map((m) =>
              m.memberNo === updated.memberNo
                ? {
                    ...m,
                    shares: updated.shares,
                    paidCount: updated.paidCount,
                  }
                : m
            )
          );
          void getDividendCategory(updated.paidCount);
        }}
      />
    </FadeIn>
  );
}
