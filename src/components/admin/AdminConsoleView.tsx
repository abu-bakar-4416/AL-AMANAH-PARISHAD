"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BellPlus,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  FolderPlus,
  ImagePlus,
  KeyRound,
  Lock,
  MailOpen,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  XCircle,
} from "lucide-react";
import { FadeIn, ModalShell } from "@/components/ui/MotionPrimitives";
import { BN_MONTHS, toBnDigits, toEnDigits } from "@/lib/bengali";
import { useAppContext } from "@/components/layout/SiteShell";

interface AdminMemberRow {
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

interface AdminPaymentRow {
  id: number;
  receiptNo: string;
  memberNoBn: string;
  member: { memberNo: number; name: string; district: string; shares: number };
  paymentType: string;
  paymentMethod: string;
  senderNumber: string;
  trxId: string;
  amount: number;
  targetYear: number;
  targetMonths: number[];
  periodLabel: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: string;
}

interface AdminProjectRow {
  id: number;
  title: string;
  category: "BUSINESS" | "SOCIAL" | "HUMANITARIAN";
  status: "চলমান" | "পরিকল্পিত" | "সম্পন্ন";
  progress: number;
  budgetLabel: string;
  investedAmount: number;
  icon: string;
  imageUrl: string | null;
  publishedDateLabel: string;
  shortDesc: string;
  fullDesc: string;
}

interface AdminGalleryRow {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  caption: string | null;
  publishedDateLabel: string;
}

interface AdminNoticeRow {
  id: number;
  category: string;
  publishedDateLabel: string;
  title: string;
  body: string;
}

interface AdminContactRow {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED";
  createdAt: string;
}

const SETTING_FIELDS: Array<{
  key: string;
  label: string;
  multiline?: boolean;
  placeholder?: string;
}> = [
  { key: "hero_subtitle", label: "হোমপেজ পরিচিতি বার্তা", multiline: true },
  { key: "about_mission", label: "লক্ষ্য ও উদ্দেশ্য (Mission)", multiline: true },
  {
    key: "about_vision",
    label: "ভবিষ্যৎ রূপকল্প (Vision ২০২৬–২০৩০)",
    multiline: true,
  },
  {
    key: "business_intro",
    label: "ব্যবসা ও বাণিজ্যিক পরিচিতি",
    multiline: true,
  },
  {
    key: "social_intro",
    label: "সামাজিক ও মানবিক কার্যক্রম পরিচিতি",
    multiline: true,
  },
  { key: "contact_address", label: "অস্থায়ী কার্যালয়ের ঠিকানা" },
  { key: "contact_phone", label: "অফিশিয়াল যোগাযোগ নম্বর" },
  { key: "contact_accounts_phone", label: "হিসাব ও ক্যাশিয়ার নম্বর" },
  {
    key: "contact_email",
    label: "অফিশিয়াল ইমেইল (ঐচ্ছিক)",
    placeholder: "info@alamanahparishad.org",
  },
  {
    key: "contact_whatsapp",
    label: "হোয়াটসঅ্যাপ নম্বর বা লিংক (ঐচ্ছিক)",
    placeholder: "8801898288200",
  },
  {
    key: "contact_facebook",
    label: "ফেসবুক পেজ লিংক (ঐচ্ছিক)",
    placeholder: "https://facebook.com/...",
  },
  {
    key: "contact_map_url",
    label: "Google Maps লিংক (ঐচ্ছিক)",
    placeholder: "https://maps.google.com/...",
  },
];

export function AdminConsoleView() {
  const { user, loadingAuth, openLoginModal, logout, showToast } =
    useAppContext();

  const [tab, setTab] = useState<
    "payments" | "members" | "vouchers" | "cms_projects" | "cms_settings" | "notices"
  >("payments");
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [members, setMembers] = useState<AdminMemberRow[]>([]);
  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [gallery, setGallery] = useState<AdminGalleryRow[]>([]);
  const [notices, setNotices] = useState<AdminNoticeRow[]>([]);
  const [messages, setMessages] = useState<AdminContactRow[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [memberSearch, setMemberSearch] = useState("");
  const [loadingData, setLoadingData] = useState(false);

  // Edit member modal
  const [editingMember, setEditingMember] = useState<AdminMemberRow | null>(
    null
  );
  const [editShares, setEditShares] = useState(1);
  const [editPhone, setEditPhone] = useState("");
  const [editPaidMonths, setEditPaidMonths] = useState<number[]>([]);
  const [savingMember, setSavingMember] = useState(false);

  // Add member modal
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDistrict, setNewDistrict] = useState("ঢাকা");
  const [newPhone, setNewPhone] = useState("");
  const [newShares, setNewShares] = useState(1);
  const [newPaidCount, setNewPaidCount] = useState(0);

  // One-time temporary PIN modal
  const [tempPinModal, setTempPinModal] = useState<{
    memberNo: number;
    name: string;
    temporaryPin: string;
  } | null>(null);
  const [resettingMemberNo, setResettingMemberNo] = useState<number | null>(
    null
  );

  // Voucher form
  const [vDirection, setVDirection] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [vFundType, setVFundType] = useState<
    "GENERAL" | "MORABAHA" | "WELFARE" | "QARD" | "OPERATIONAL"
  >("MORABAHA");
  const [vCategory, setVCategory] = useState("");
  const [vDesc, setVDesc] = useState("");
  const [vAmount, setVAmount] = useState("");
  const [vSummary, setVSummary] = useState<{
    totalIncome: number;
    totalExpense: number;
    netCash: number;
  } | null>(null);

  // Project form
  const [pTitle, setPTitle] = useState("");
  const [pCategory, setPCategory] = useState<
    "BUSINESS" | "SOCIAL" | "HUMANITARIAN"
  >("BUSINESS");
  const [pStatus, setPStatus] = useState<"চলমান" | "পরিকল্পিত" | "সম্পন্ন">(
    "চলমান"
  );
  const [pProgress, setPProgress] = useState(50);
  const [pBudget, setPBudget] = useState("");
  const [pDate, setPDate] = useState("২৩ ডিসেম্বর, ২০২৬");
  const [pImageUrl, setPImageUrl] = useState("");
  const [pShort, setPShort] = useState("");
  const [pFull, setPFull] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Gallery form
  const [gTitle, setGTitle] = useState("");
  const [gCategory, setGCategory] = useState<
    "BUSINESS" | "SOCIAL" | "HUMANITARIAN" | "EVENT"
  >("SOCIAL");
  const [gImageUrl, setGImageUrl] = useState("");
  const [gCaption, setGCaption] = useState("");
  const [gDate, setGDate] = useState("ডিসেম্বর ২০২৬");

  // Notice form
  const [nCat, setNCat] = useState<"জরুরি" | "সভা" | "সাধারণ">("সাধারণ");
  const [nDate, setNDate] = useState("২৩ ডিসেম্বর, ২০২৬");
  const [nTitle, setNTitle] = useState("");
  const [nBody, setNBody] = useState("");
  const [nPinned, setNPinned] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [pRes, mRes, vRes, pjRes, gRes, sRes, nRes, cRes] =
        await Promise.all([
          fetch("/api/payments", { cache: "no-store" }),
          fetch("/api/members", { cache: "no-store" }),
          fetch("/api/vouchers", { cache: "no-store" }),
          fetch("/api/projects", { cache: "no-store" }),
          fetch("/api/gallery", { cache: "no-store" }),
          fetch("/api/settings", { cache: "no-store" }),
          fetch("/api/notices", { cache: "no-store" }),
          fetch("/api/contact", { cache: "no-store" }),
        ]);
      if (pRes.ok) setPayments((await pRes.json()).payments || []);
      if (mRes.ok) setMembers((await mRes.json()).members || []);
      if (vRes.ok) {
        const vd = await vRes.json();
        setVSummary({
          totalIncome: vd.totalIncome,
          totalExpense: vd.totalExpense,
          netCash: vd.netCash,
        });
      }
      if (pjRes.ok) setProjects((await pjRes.json()).projects || []);
      if (gRes.ok) setGallery((await gRes.json()).items || []);
      if (sRes.ok) setSiteSettings((await sRes.json()).settings || {});
      if (nRes.ok) setNotices((await nRes.json()).notices || []);
      if (cRes.ok) setMessages((await cRes.json()).messages || []);
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingImg(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "ছবি আপলোড ব্যর্থ হয়েছে", "error");
        return;
      }
      onDone(data.url);
      showToast("ছবি সফলভাবে আপলোড হয়েছে!");
    } catch {
      showToast("আপলোডের সময় সমস্যা হয়েছে", "error");
    } finally {
      setUploadingImg(false);
    }
  };

  const handlePaymentAction = async (
    id: number,
    action: "verify" | "reject"
  ) => {
    const rejectionReason =
      action === "reject"
        ? window.prompt("বাতিলের কারণ লিখুন (ঐচ্ছিক):") || "তথ্য/TrxID অমিল"
        : undefined;

    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, rejectionReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "প্রক্রিয়াজাত করা যায়নি", "error");
        return;
      }
      showToast(
        action === "verify"
          ? "পেমেন্ট যাচাই ও সদস্যের মাস আপডেট হয়েছে!"
          : "পেমেন্ট বাতিল করা হয়েছে।"
      );
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const openEditMember = (m: AdminMemberRow) => {
    setEditingMember(m);
    setEditShares(m.shares);
    setEditPhone(m.phone || "");
    setEditPaidMonths(m.paidMonths);
  };

  const handleSaveEditMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setSavingMember(true);
    try {
      const res = await fetch(`/api/members/${editingMember.memberNo}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shares: editShares,
          phone: editPhone,
          paidMonths: editPaidMonths,
          year: 2026,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "আপডেট করা যায়নি", "error");
        return;
      }
      setEditingMember(null);
      showToast("সদস্যের তথ্য ও মাসিক হিসাব আপডেট হয়েছে!");
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setSavingMember(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          district: newDistrict,
          phone: newPhone,
          shares: newShares,
          paidMonthsCount: newPaidCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "যুক্ত করা যায়নি", "error");
        return;
      }
      setAddMemberOpen(false);
      setNewName("");
      setNewPhone("");
      setNewShares(1);
      setNewPaidCount(0);
      if (data.temporaryPin) {
        setTempPinModal({
          memberNo: data.member.memberNo,
          name: data.member.name,
          temporaryPin: data.temporaryPin,
        });
      }
      showToast(`নতুন সদস্য (নং-${data.member.memberNoBn}) যুক্ত হয়েছে!`);
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleResetMemberPin = async (m: AdminMemberRow) => {
    if (
      !window.confirm(
        `সদস্য নং-${m.memberNoBn} (${m.name})-এর জন্য নতুন র‍্যান্ডম অস্থায়ী পিন তৈরি করবেন? এতে তাঁর পুরোনো সব সেশন বাতিল হয়ে যাবে এবং লগইনের পর নতুন পিন সেট করা বাধ্যতামূলক হবে।`
      )
    ) {
      return;
    }

    setResettingMemberNo(m.memberNo);
    try {
      const res = await fetch(`/api/admin/members/${m.memberNo}/reset-pin`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "পিন রিসেট করা যায়নি", "error");
        return;
      }
      setTempPinModal({
        memberNo: data.memberNo,
        name: data.name,
        temporaryPin: data.temporaryPin,
      });
      showToast(`সদস্য নং-${m.memberNoBn}-এর অস্থায়ী পিন তৈরি হয়েছে!`);
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setResettingMemberNo(null);
    }
  };

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction: vDirection,
          fundType: vFundType,
          category: vCategory,
          description: vDesc,
          amount: vAmount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "ভাউচার সংরক্ষণ করা যায়নি", "error");
        return;
      }
      setVCategory("");
      setVDesc("");
      setVAmount("");
      showToast(`ভাউচার (${data.voucher.voucherNo}) সংরক্ষিত হয়েছে!`);
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pTitle,
          category: pCategory,
          status: pStatus,
          progress: pProgress,
          budgetLabel: pBudget,
          publishedDateLabel: pDate,
          imageUrl: pImageUrl || null,
          shortDesc: pShort,
          fullDesc: pFull,
          icon: pCategory === "BUSINESS" ? "sprout" : "heart-handshake",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "প্রজেক্ট যোগ করা যায়নি", "error");
        return;
      }
      setPTitle("");
      setPBudget("");
      setPImageUrl("");
      setPShort("");
      setPFull("");
      showToast("নতুন প্রজেক্ট সফলভাবে যুক্ত হয়েছে!");
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!window.confirm("প্রজেক্টটি মুছে ফেলতে চান?")) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("প্রজেক্ট মুছে ফেলা হয়েছে।");
      loadAdminData();
    }
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: gTitle,
          category: gCategory,
          imageUrl: gImageUrl,
          caption: gCaption,
          publishedDateLabel: gDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "ছবি যুক্ত করা যায়নি", "error");
        return;
      }
      setGTitle("");
      setGImageUrl("");
      setGCaption("");
      showToast("গ্যালারিতে ছবি যুক্ত হয়েছে!");
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleDeleteGallery = async (id: number) => {
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("গ্যালারি থেকে ছবি সরানো হয়েছে।");
      loadAdminData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: siteSettings }),
      });
      if (!res.ok) {
        showToast("সেটিংস সেভ করা যায়নি", "error");
        return;
      }
      showToast("ওয়েবসাইটের তথ্য সফলভাবে আপডেট হয়েছে!");
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: nCat,
          publishedDateLabel: nDate,
          title: nTitle,
          body: nBody,
          isPinned: nPinned,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "নোটিশ প্রকাশ করা যায়নি", "error");
        return;
      }
      setNTitle("");
      setNBody("");
      setNPinned(false);
      showToast("নতুন নোটিশ সফলভাবে প্রকাশিত হয়েছে!");
      loadAdminData();
    } catch {
      showToast("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleDeleteNotice = async (id: number) => {
    if (!window.confirm("নোটিশটি মুছে ফেলতে চান?")) return;
    const res = await fetch(`/api/notices/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("নোটিশ মুছে ফেলা হয়েছে।");
      loadAdminData();
    }
  };

  const handleMarkMessage = async (id: number, status: "READ" | "REPLIED") => {
    const res = await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      loadAdminData();
      showToast("বার্তার অবস্থা আপডেট হয়েছে।");
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    const qEn = toEnDigits(q);
    return members.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.memberNoBn.includes(q) ||
        String(m.memberNo).includes(qEn) ||
        m.district.toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  if (loadingAuth) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        যাচাই করা হচ্ছে...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <FadeIn className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-emeraldDeep">
            ক্যাশিয়ার / অ্যাডমিন প্যানেল
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            অনলাইন পেমেন্ট যাচাই, সদস্যদের হিসাব, আয়-ব্যয় ভাউচার, প্রজেক্ট,
            ছবির গ্যালারি ও ওয়েবসাইটের তথ্য পরিবর্তনের জন্য অ্যাডমিন পিন দিন।
          </p>
          <button
            type="button"
            onClick={() => openLoginModal({ mode: "admin" })}
            className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid text-white font-bold py-3 rounded-xl shadow-xs text-sm"
          >
            অ্যাডমিন পিন দিয়ে আনলক করুন
          </button>
        </div>
      </FadeIn>
    );
  }

  const pendingCount = payments.filter((p) => p.status === "PENDING").length;
  const unreadMessagesCount = messages.filter(
    (m) => m.status === "UNREAD"
  ).length;

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-amber-800 font-bold text-xs bg-amber-100 px-3 py-1 rounded-full mb-2">
            ক্যাশিয়ার ও CMS পরিচালনা প্যানেল
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
            অ্যাডমিন কনসোল
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/export?format=csv"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:border-emeraldMid text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl"
          >
            <Download className="w-4 h-4 text-emeraldMid" />
            <span>CSV ডাউনলোড</span>
          </a>
          <a
            href="/api/export?format=json"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:border-emeraldMid text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl"
          >
            <FileSpreadsheet className="w-4 h-4 text-emeraldMid" />
            <span>JSON ব্যাকআপ</span>
          </a>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold px-3.5 py-2.5 rounded-xl"
          >
            <Lock className="w-4 h-4" />
            <span>লক করুন</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
        {[
          {
            id: "payments",
            label: `পেমেন্ট যাচাই (${toBnDigits(pendingCount)})`,
          },
          {
            id: "members",
            label: `সদস্য (${toBnDigits(members.length)})`,
          },
          { id: "vouchers", label: "আয়-ব্যয় ভাউচার" },
          { id: "cms_projects", label: "প্রজেক্ট ও গ্যালারি" },
          { id: "cms_settings", label: "সাইট কনটেন্ট ও যোগাযোগ" },
          {
            id: "notices",
            label: `নোটিশ ও বার্তা (${toBnDigits(unreadMessagesCount)})`,
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={
              tab === item.id
                ? "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emeraldDeep text-white transition-all"
                : "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-emeraldDeep transition-all"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadingData ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          ডাটা লোড হচ্ছে...
        </div>
      ) : null}

      {/* Tab 1: Payments Queue */}
      {tab === "payments" && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-emeraldDeep text-white text-xs sm:text-sm">
                  <th className="py-3.5 px-4">রসিদ ও তারিখ</th>
                  <th className="py-3.5 px-4">সদস্য</th>
                  <th className="py-3.5 px-4">মাস ও ধরন</th>
                  <th className="py-3.5 px-4">পরিমাণ / TrxID</th>
                  <th className="py-3.5 px-4">অবস্থা</th>
                  <th className="py-3.5 px-4 text-right">সিদ্ধান্ত</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      এখনো কোনো অনলাইন পেমেন্ট জমা পড়েনি।
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3.5 px-4 font-mono font-bold text-emeraldDeep">
                        {p.receiptNo}
                        <div className="text-[11px] font-sans text-slate-400">
                          {new Date(p.createdAt).toLocaleDateString("bn-BD")}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          {p.member.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          নং-{p.memberNoBn} • {p.senderNumber}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">
                          {p.periodLabel}
                        </div>
                        <div className="text-xs text-slate-500">
                          {p.paymentType}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-emeraldDeep">
                          ৳ {toBnDigits(p.amount)}
                        </div>
                        <div className="font-mono text-xs text-slate-600">
                          {p.trxId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold">
                        {p.status === "VERIFIED" ? (
                          <span className="bg-emerald-100 text-emeraldDeep px-2.5 py-1 rounded-full">
                            যাচাইকৃত
                          </span>
                        ) : p.status === "REJECTED" ? (
                          <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded-full">
                            বাতিল
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                            অপেক্ষমাণ
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {p.status === "PENDING" ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handlePaymentAction(p.id, "verify")}
                              className="inline-flex items-center gap-1 bg-emeraldDeep hover:bg-emeraldMid text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              অনুমোদন
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePaymentAction(p.id, "reject")}
                              className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">সম্পন্ন</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Members Management */}
      {tab === "members" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="নাম, সদস্য নং বা জেলা দিয়ে খুঁজুন..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>
            <button
              type="button"
              onClick={() => setAddMemberOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-emeraldDeep hover:bg-emeraldMid text-white font-bold px-4 py-2.5 rounded-xl text-sm"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              <span>+ নতুন সদস্য যুক্ত করুন</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emeraldDeep text-white text-xs sm:text-sm">
                    <th className="py-3.5 px-4">নং</th>
                    <th className="py-3.5 px-4">নাম ও জেলা</th>
                    <th className="py-3.5 px-4">মোবাইল</th>
                    <th className="py-3.5 px-4">শেয়ার</th>
                    <th className="py-3.5 px-4">পরিশোধ (২০২৬)</th>
                    <th className="py-3.5 px-4 text-right">সম্পাদনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-emeraldLight/40">
                      <td className="py-3 px-4 font-mono font-bold text-emeraldDeep">
                        {m.memberNoBn}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <div className="text-xs text-slate-500">
                          {m.district}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">
                        {m.phone || "নেই"}
                      </td>
                      <td className="py-3 px-4 font-bold text-emeraldDeep">
                        {toBnDigits(m.shares)}টি
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-emeraldDeep">
                          {toBnDigits(m.paidCount)}/১২ মাস
                        </span>
                        <div className="text-[11px] text-slate-500">
                          {m.periodSummary}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditMember(m)}
                            className="bg-emeraldLight hover:bg-emeraldDeep text-emeraldDeep hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                          >
                            হিসাব আপডেট
                          </button>
                          <button
                            type="button"
                            disabled={resettingMemberNo === m.memberNo}
                            onClick={() => handleResetMemberPin(m)}
                            className="bg-amber-100 hover:bg-amber-500 text-amber-900 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <KeyRound className="w-3 h-3" />
                            <span>
                              {resettingMemberNo === m.memberNo
                                ? "রিসেট হচ্ছে..."
                                : "পিন রিসেট"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Vouchers */}
      {tab === "vouchers" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            {vSummary && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
                <h2 className="text-base font-bold text-emeraldDeep">
                  বর্তমান তহবিল স্থিতি
                </h2>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">মোট আয়:</span>
                  <span className="font-bold text-emeraldDeep">
                    ৳ {toBnDigits(vSummary.totalIncome.toLocaleString("en-IN"))}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">মোট ব্যয়:</span>
                  <span className="font-bold text-amber-700">
                    ৳ {toBnDigits(vSummary.totalExpense.toLocaleString("en-IN"))}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-base">
                  <span className="font-bold text-slate-800">নিট ক্যাশ:</span>
                  <span className="font-bold text-emeraldRich">
                    ৳ {toBnDigits(vSummary.netCash.toLocaleString("en-IN"))}
                  </span>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleCreateVoucher}
            className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4"
          >
            <h2 className="text-base font-bold text-emeraldDeep">
              নতুন আয় রশিদ / ব্যয় ভাউচার এন্ট্রি (ধারা ৫-খ)
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  লেনদেনের ধরন *
                </label>
                <select
                  value={vDirection}
                  onChange={(e) =>
                    setVDirection(e.target.value as "INCOME" | "EXPENSE")
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-emeraldMid"
                >
                  <option value="EXPENSE">ব্যয় ভাউচার (Expense)</option>
                  <option value="INCOME">আয় রশিদ (Income)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তহবিল খাত *
                </label>
                <select
                  value={vFundType}
                  onChange={(e) =>
                    setVFundType(
                      e.target.value as
                        | "GENERAL"
                        | "MORABAHA"
                        | "WELFARE"
                        | "QARD"
                        | "OPERATIONAL"
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-emeraldMid"
                >
                  <option value="MORABAHA">মোরাবাহা ব্যবসা</option>
                  <option value="WELFARE">
                    কল্যাণ ফান্ড (শুধু শিক্ষা/চিকিৎসা/স্বাবলম্বী)
                  </option>
                  <option value="QARD">কর্জে হাসানাহ</option>
                  <option value="OPERATIONAL">আনুষঙ্গিক / দাপ্তরিক</option>
                  <option value="GENERAL">সাধারণ সঞ্চয় / ভর্তি</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  খাতের নাম *
                </label>
                <input
                  type="text"
                  required
                  value={vCategory}
                  onChange={(e) => setVCategory(e.target.value)}
                  placeholder="যেমন: চিকিৎসা সহায়তা বা পণ্য ক্রয়"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  টাকার পরিমাণ (৳) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={vAmount}
                  onChange={(e) => setVAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                বিস্তারিত বিবরণ *
              </label>
              <textarea
                rows={3}
                required
                value={vDesc}
                onChange={(e) => setVDesc(e.target.value)}
                placeholder="ভাউচারের পূর্ণ বিবরণ লিখুন..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-3 rounded-xl text-sm transition-colors"
            >
              ভাউচার সংরক্ষণ করুন
            </button>
          </form>
        </div>
      )}

      {/* Tab 4: Projects & Gallery CMS */}
      {tab === "cms_projects" && (
        <div className="space-y-8">
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateProject}
              className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3.5"
            >
              <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-emeraldMid" />
                <span>নতুন প্রজেক্ট যুক্ত করুন</span>
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রজেক্টের শিরোনাম *
                </label>
                <input
                  type="text"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ক্যাটাগরি
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) =>
                      setPCategory(
                        e.target.value as "BUSINESS" | "SOCIAL" | "HUMANITARIAN"
                      )
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="BUSINESS">ব্যবসা</option>
                    <option value="SOCIAL">সামাজিক</option>
                    <option value="HUMANITARIAN">মানবিক</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    অবস্থা
                  </label>
                  <select
                    value={pStatus}
                    onChange={(e) =>
                      setPStatus(
                        e.target.value as "চলমান" | "পরিকল্পিত" | "সম্পন্ন"
                      )
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="চলমান">চলমান</option>
                    <option value="পরিকল্পিত">পরিকল্পিত</option>
                    <option value="সম্পন্ন">সম্পন্ন</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    অগ্রগতি (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={pProgress}
                    onChange={(e) =>
                      setPProgress(Number.parseInt(e.target.value || "0", 10) || 0)
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বাজেট / লক্ষ্য *
                  </label>
                  <input
                    type="text"
                    required
                    value={pBudget}
                    onChange={(e) => setPBudget(e.target.value)}
                    placeholder="যেমন: বাজেট ৳ ২,০০,০০০"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    তারিখ
                  </label>
                  <input
                    type="text"
                    value={pDate}
                    onChange={(e) => setPDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ছবি আপলোড বা URL (ঐচ্ছিক)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pImageUrl}
                    onChange={(e) => setPImageUrl(e.target.value)}
                    placeholder="/uploads/... বা https://..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <label className="cursor-pointer bg-emeraldLight hover:bg-emerald-100 text-emeraldDeep text-xs font-bold px-3 py-2 rounded-xl shrink-0">
                    {uploadingImg ? "আপলোড..." : "ফাইল"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], setPImageUrl)
                      }
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  সংক্ষিপ্ত বিবরণ *
                </label>
                <textarea
                  rows={2}
                  required
                  value={pShort}
                  onChange={(e) => setPShort(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পূর্ণ বিবরণ *
                </label>
                <textarea
                  rows={3}
                  required
                  value={pFull}
                  onChange={(e) => setPFull(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-2.5 rounded-xl text-sm"
              >
                প্রজেক্ট সংরক্ষণ করুন
              </button>
            </form>

            {/* Gallery Form */}
            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={handleCreateGallery}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3.5"
              >
                <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
                  <ImagePlus className="w-5 h-5 text-emeraldMid" />
                  <span>ফটো গ্যালারিতে ছবি যোগ করুন</span>
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      ছবির শিরোনাম *
                    </label>
                    <input
                      type="text"
                      required
                      value={gTitle}
                      onChange={(e) => setGTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      বিভাগ
                    </label>
                    <select
                      value={gCategory}
                      onChange={(e) =>
                        setGCategory(
                          e.target.value as
                            | "BUSINESS"
                            | "SOCIAL"
                            | "HUMANITARIAN"
                            | "EVENT"
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="SOCIAL">সামাজিক কার্যক্রম</option>
                      <option value="HUMANITARIAN">মানবিক সহায়তা</option>
                      <option value="BUSINESS">ব্যবসায়িক</option>
                      <option value="EVENT">সভা ও অনুষ্ঠান</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ছবি আপলোড বা URL *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={gImageUrl}
                      onChange={(e) => setGImageUrl(e.target.value)}
                      placeholder="/uploads/... বা https://..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <label className="cursor-pointer bg-emeraldLight hover:bg-emerald-100 text-emeraldDeep text-xs font-bold px-3 py-2 rounded-xl shrink-0">
                      {uploadingImg ? "আপলোড..." : "ফাইল"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], setGImageUrl)
                        }
                      />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={gCaption}
                    onChange={(e) => setGCaption(e.target.value)}
                    placeholder="ছোট বিবরণ (ঐচ্ছিক)"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={gDate}
                    onChange={(e) => setGDate(e.target.value)}
                    placeholder="তারিখ"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-2.5 rounded-xl text-sm"
                >
                  গ্যালারিতে যুক্ত করুন
                </button>
              </form>

              {/* Existing Projects & Gallery List */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3">
                <h3 className="text-sm font-bold text-emeraldDeep">
                  বিদ্যমান প্রজেক্ট ({toBnDigits(projects.length)}) ও ছবি (
                  {toBnDigits(gallery.length)})
                </h3>
                <div className="space-y-2">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2 text-xs"
                    >
                      <div>
                        <strong className="text-slate-900">{p.title}</strong>{" "}
                        <span className="text-slate-500">
                          ({p.category} • {p.status})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {gallery.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-2 bg-emeraldLight/50 rounded-xl px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-emeraldDeep">
                        📷 {g.title} ({g.category})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Site Settings & Contact Links CMS */}
      {tab === "cms_settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-emeraldDeep flex items-center gap-2">
                <Settings className="w-5 h-5 text-emeraldMid" />
                <span>ওয়েবসাইটের মূল লেখা ও যোগাযোগ মাধ্যম পরিচালনা</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                এখান থেকে যেকোনো সময় ইমেইল, হোয়াটসঅ্যাপ, ফেসবুক, Google Maps ও
                পেজগুলোর মূল বিবরণ আপডেট করতে পারবেন।
              </p>
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 bg-emeraldDeep hover:bg-emeraldMid disabled:opacity-60 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{savingSettings ? "সেভ হচ্ছে..." : "সব পরিবর্তন সেভ করুন"}</span>
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {SETTING_FIELDS.map((field) => (
              <div
                key={field.key}
                className={field.multiline ? "md:col-span-2" : ""}
              >
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {field.label}
                </label>
                {field.multiline ? (
                  <textarea
                    rows={2}
                    value={siteSettings[field.key] ?? ""}
                    onChange={(e) =>
                      setSiteSettings((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                  />
                ) : (
                  <input
                    type="text"
                    value={siteSettings[field.key] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      setSiteSettings((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                  />
                )}
              </div>
            ))}
          </div>
        </form>
      )}

      {/* Tab 6: Notices & Contact Messages */}
      {tab === "notices" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateNotice}
            className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
          >
            <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
              <BellPlus className="w-5 h-5 text-emeraldMid" />
              <span>নতুন দাপ্তরিক নোটিশ প্রকাশ করুন</span>
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ক্যাটাগরি
                </label>
                <select
                  value={nCat}
                  onChange={(e) =>
                    setNCat(e.target.value as "জরুরি" | "সভা" | "সাধারণ")
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-emeraldMid"
                >
                  <option value="সাধারণ">সাধারণ</option>
                  <option value="জরুরি">জরুরি</option>
                  <option value="সভা">সভা</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তারিখ (বাংলায়)
                </label>
                <input
                  type="text"
                  required
                  value={nDate}
                  onChange={(e) => setNDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                নোটিশের শিরোনাম *
              </label>
              <input
                type="text"
                required
                value={nTitle}
                onChange={(e) => setNTitle(e.target.value)}
                placeholder="শিরোনাম লিখুন"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                বিস্তারিত বিবরণ *
              </label>
              <textarea
                rows={4}
                required
                value={nBody}
                onChange={(e) => setNBody(e.target.value)}
                placeholder="নোটিশের পূর্ণ বক্তব্য..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={nPinned}
                onChange={(e) => setNPinned(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>উপরে পিন করে রাখুন</span>
            </label>

            <button
              type="submit"
              className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-3 rounded-xl text-sm transition-colors"
            >
              নোটিশ প্রকাশ করুন
            </button>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700">
                প্রকাশিত নোটিশসমূহ ({toBnDigits(notices.length)}):
              </div>
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2 text-xs"
                >
                  <span className="font-medium truncate">{n.title}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteNotice(n.id)}
                    className="text-red-600 hover:text-red-800 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </form>

          {/* Contact Messages Inbox */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-emeraldDeep flex items-center gap-2">
              <MailOpen className="w-5 h-5 text-emeraldMid" />
              <span>যোগাযোগ ফর্ম থেকে প্রাপ্ত বার্তা ({toBnDigits(messages.length)})</span>
            </h2>

            {messages.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">
                এখনো কোনো দর্শনার্থীর বার্তা আসেনি।
              </div>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      m.status === "UNREAD"
                        ? "border-amber-300 bg-amber-50/50"
                        : "border-slate-200 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-bold text-slate-900">
                        {m.name}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          ({m.phone})
                        </span>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200">
                        {m.status === "UNREAD"
                          ? "নতুন"
                          : m.status === "REPLIED"
                            ? "উত্তর দেওয়া হয়েছে"
                            : "পঠিত"}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-emeraldDeep">
                      বিষয়: {m.subject}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {m.message}
                    </p>
                    {m.status !== "REPLIED" && (
                      <div className="flex gap-2 pt-1">
                        {m.status === "UNREAD" && (
                          <button
                            type="button"
                            onClick={() => handleMarkMessage(m.id, "READ")}
                            className="text-[11px] font-bold bg-white border border-slate-300 px-2.5 py-1 rounded-lg"
                          >
                            পঠিত চিহ্নিত করুন
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleMarkMessage(m.id, "REPLIED")}
                          className="text-[11px] font-bold bg-emeraldLight text-emeraldDeep px-2.5 py-1 rounded-lg"
                        >
                          উত্তর সম্পন্ন
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      <ModalShell
        open={Boolean(editingMember)}
        onClose={() => setEditingMember(null)}
        title="সদস্যের হিসাব সম্পাদনা"
      >
        {editingMember && (
          <form onSubmit={handleSaveEditMember} className="space-y-4">
            <h3 className="text-lg font-bold text-emeraldDeep">
              নং-{editingMember.memberNoBn} • {editingMember.name}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  শেয়ার সংখ্যা
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={editShares}
                  onChange={(e) =>
                    setEditShares(
                      Math.max(
                        1,
                        Number.parseInt(e.target.value || "1", 10) || 1
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emeraldDeep outline-none focus:border-emeraldMid"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মোবাইল নম্বর
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="০১XXXXXXXXX"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                ২০২৬ সালের পরিশোধিত মাস ({toBnDigits(editPaidMonths.length)}/১২):
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {BN_MONTHS.map((mn, idx) => {
                  const mNum = idx + 1;
                  const checked = editPaidMonths.includes(mNum);
                  return (
                    <button
                      key={mn}
                      type="button"
                      onClick={() =>
                        setEditPaidMonths((prev) =>
                          prev.includes(mNum)
                            ? prev.filter((x) => x !== mNum)
                            : [...prev, mNum].sort((a, b) => a - b)
                        )
                      }
                      className={
                        checked
                          ? "py-2 px-2 rounded-xl text-xs font-bold bg-emeraldDeep text-white border border-emeraldDeep"
                          : "py-2 px-2 rounded-xl text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200"
                      }
                    >
                      {mn}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingMember}
              className="w-full bg-emeraldDeep hover:bg-emeraldMid disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {savingMember ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সেভ করুন"}
            </button>
          </form>
        )}
      </ModalShell>

      {/* Add Member Modal */}
      <ModalShell
        open={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        title="নতুন সদস্য যুক্ত করুন"
        maxWidth="max-w-md"
      >
        <h3 className="text-lg font-bold text-emeraldDeep mb-4">
          নতুন সদস্য এন্ট্রি
        </h3>
        <form onSubmit={handleCreateMember} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              সদস্যের নাম *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-emeraldMid"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                জেলা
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
                পরিশোধিত মাস (০–১২)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={newPaidCount}
                onChange={(e) =>
                  setNewPaidCount(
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
            className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-2.5 rounded-xl text-sm"
          >
            যুক্ত করুন
          </button>
        </form>
      </ModalShell>

      {/* One-Time Temporary PIN Modal */}
      <ModalShell
        open={Boolean(tempPinModal)}
        onClose={() => setTempPinModal(null)}
        title="এককালীন অস্থায়ী পিন"
        maxWidth="max-w-md"
      >
        {tempPinModal && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong>সতর্কতা:</strong> এই অস্থায়ী পিনটি নিরাপত্তার জন্য{" "}
              <strong>শুধুমাত্র একবারই</strong> দেখানো হচ্ছে। ডায়ালগ বন্ধ করলে
              এটি আর দেখা যাবে না।
            </div>

            <div className="text-sm text-slate-700 space-y-1">
              <div>
                <strong>সদস্য:</strong> নং-{toBnDigits(tempPinModal.memberNo)} •{" "}
                {tempPinModal.name}
              </div>
              <div className="text-xs text-slate-500">
                তাঁর পূর্বের সব লগইন সেশন বাতিল হয়েছে। এই অস্থায়ী পিন দিয়ে প্রথমবার
                প্রবেশ করলে তাঁকে নতুন ৬+ অঙ্কের পিন সেট করতে হবে।
              </div>
            </div>

            <div className="bg-slate-900 text-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3">
              <span className="font-mono text-2xl font-bold tracking-[0.2em] select-all">
                {tempPinModal.temporaryPin}
              </span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      tempPinModal.temporaryPin
                    );
                    showToast("অস্থায়ী পিন কপি করা হয়েছে!");
                  } catch {
                    showToast("পিনটি সিলেক্ট করে কপি করুন।", "error");
                  }
                }}
                className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold px-3.5 py-2 rounded-xl shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>কপি</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTempPinModal(null)}
              className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-bold py-2.5 rounded-xl text-sm"
            >
              বুঝেছি ও সংরক্ষণ করেছি (বন্ধ করুন)
            </button>
          </div>
        )}
      </ModalShell>
    </FadeIn>
  );
}
