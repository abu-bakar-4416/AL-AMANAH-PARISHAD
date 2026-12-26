"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  HeartPulse,
  Home,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { ModalShell, ScrollProgressBar } from "@/components/ui/MotionPrimitives";
import { PinChangeForm } from "@/components/auth/PinChangeForm";

export interface AuthUser {
  memberId: number;
  memberNo: number;
  name: string;
  role: "MEMBER" | "ADMIN" | "SHURA" | "WELFARE";
  mustChangePin?: boolean;
}

interface AppContextValue {
  user: AuthUser | null;
  loadingAuth: boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  openLoginModal: (opts?: {
    mode?: "member" | "admin";
    memberNo?: number;
    memberName?: string;
    onSuccess?: () => void;
  }) => void;
  showToast: (msg: string, tone?: "success" | "error") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside SiteShell");
  return ctx;
}

const MOBILE_BOTTOM_ITEMS = [
  { href: "/", label: "হোম", icon: Home },
  { href: "/accounts", label: "হিসাব", icon: BarChart3 },
  { href: "/committee", label: "সদস্য", icon: Users },
  { href: "/payment", label: "পেমেন্ট", icon: Wallet },
  { href: "/dashboard", label: "পোর্টাল", icon: UserCheck },
];

export function SiteShell({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"about" | "activities" | null>(
    null
  );
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [loadingAuth, setLoadingAuth] = useState(initialUser === null);

  const [toast, setToast] = useState<{
    msg: string;
    tone: "success" | "error";
  } | null>(null);

  const showToast = useCallback(
    (msg: string, tone: "success" | "error" = "success") => {
      setToast({ msg, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      // silent
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("সফলভাবে লগআউট হয়েছে।");
    router.refresh();
  }, [router, showToast]);

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"member" | "admin">("member");
  const [loginMemberNo, setLoginMemberNo] = useState("");
  const [loginMemberName, setLoginMemberName] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginCallback, setLoginCallback] = useState<(() => void) | null>(null);

  const openLoginModal = useCallback(
    (opts?: {
      mode?: "member" | "admin";
      memberNo?: number;
      memberName?: string;
      onSuccess?: () => void;
    }) => {
      setLoginMode(opts?.mode ?? "member");
      setLoginMemberNo(opts?.memberNo ? String(opts.memberNo) : "");
      setLoginMemberName(opts?.memberName ?? "");
      setLoginPin("");
      setLoginError("");
      setLoginCallback(() => opts?.onSuccess ?? null);
      setLoginOpen(true);
    },
    []
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: loginMode,
          memberNo: loginMode === "member" ? loginMemberNo : undefined,
          pin: loginPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "ভুল পিন কোড!");
        return;
      }
      setUser(data.user);
      setLoginOpen(false);
      showToast(
        data.user.mustChangePin
          ? "নিরাপত্তার জন্য প্রথমে নতুন পিন সেট করুন।"
          : data.user.role === "ADMIN"
            ? "অ্যাডমিন প্যানেল আনলক হয়েছে!"
            : "আপনার প্রোফাইল আনলক হয়েছে!"
      );
      router.refresh();
      if (!data.user.mustChangePin && loginCallback) loginCallback();
    } catch {
      setLoginError("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const isAboutActive =
    pathname.startsWith("/about") ||
    pathname.startsWith("/constitution") ||
    pathname.startsWith("/committee");

  const isActivitiesActive =
    pathname.startsWith("/business") ||
    pathname.startsWith("/social") ||
    pathname.startsWith("/projects");

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        refreshAuth,
        logout,
        openLoginModal,
        showToast,
      }}
    >
      {user?.mustChangePin ? (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-block text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full mb-1">
                  সদস্য: {user.name}
                </span>
                <h1 className="text-xl font-bold text-emeraldDeep">
                  নতুন পিন সেট করা বাধ্যতামূলক
                </h1>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 px-3 py-2 rounded-xl transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>লগআউট</span>
              </button>
            </div>

            <PinChangeForm
              forced
              onCompleted={(nextUser) => {
                setUser(nextUser);
                router.refresh();
              }}
            />
          </div>
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`fixed bottom-6 right-4 z-50 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium flex items-center gap-2 ${
                toast.tone === "error"
                  ? "bg-red-700 text-white border-red-400/50"
                  : "bg-emeraldDeep text-white border-goldWarm/40"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{toast.msg}</span>
            </div>
          )}
        </div>
      ) : (
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
        {/* Top Utility Strip */}
        <div className="no-print bg-emeraldDeep text-emerald-100 text-xs border-b border-amber-400/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                নন্দীপাড়া, বাসাবো, ঢাকা
              </span>
              <a
                href="tel:01898288200"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-amber-300" />
                ০১৮৯৮-২৮৮২০০
              </a>
              <a
                href="tel:01317863293"
                className="hidden sm:inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5 text-amber-300" />
                হিসাব: ০১৩১৭৮৬৩২৯৩
              </a>
            </div>
            <Link
              href="/notices#categories"
              className="inline-flex items-center gap-1.5 bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-400/35 font-semibold transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
              <span>লভ্যাংশের শর্ত পূরণের শেষ দিন: ১৫ ডিসেম্বর ২০২৬</span>
            </Link>
          </div>
        </div>

        {/* Sticky Main Header */}
        <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-[74px] gap-3">
              {/* Brand */}
              <Link
                href="/"
                className="flex items-center gap-2.5 text-left group shrink-0"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-emeraldDeep to-emeraldMid shadow-sm border-2 border-goldWarm/60 shrink-0 group-hover:scale-105 transition-transform p-1 flex items-center justify-center">
                  <Image
                    src="/logo.png"
                    alt="আল-আমানাহ পরিষদ লোগো"
                    width={44}
                    height={44}
                    className="object-contain"
                    priority
                  />
                </div>
                <div>
                  <span className="block text-base sm:text-lg font-bold text-emeraldDeep leading-tight tracking-tight">
                    আল-আমানাহ পরিষদ
                  </span>
                  <span className="block text-[11px] font-medium text-emeraldMid tracking-wide">
                    বাংলাদেশ • ভ্রাতৃত্ব, বন্ধন, ঐক্য
                  </span>
                </div>
              </Link>

              {/* Desktop Navigation (6 clean items with dropdowns) */}
              <nav
                aria-label="প্রধান মেনু"
                className="hidden lg:flex items-center gap-0.5 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80"
              >
                <Link
                  href="/"
                  className={
                    pathname === "/"
                      ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1.5 bg-emeraldDeep text-white shadow-xs"
                      : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                  }
                >
                  <Home className="w-4 h-4" />
                  <span>হোম</span>
                </Link>

                {/* About & Governance Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setOpenDropdown("about")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((d) => (d === "about" ? null : "about"))
                    }
                    className={
                      isAboutActive
                        ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1 bg-emeraldDeep text-white shadow-xs"
                        : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                    }
                  >
                    <Building2 className="w-4 h-4" />
                    <span>পরিচিতি</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                  </button>
                  {openDropdown === "about" && (
                    <div className="absolute left-0 top-full pt-1.5 w-56 z-50">
                      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 space-y-0.5">
                        <Link
                          href="/about"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <Building2 className="w-4 h-4 text-emeraldMid" />
                          <span>আমাদের সম্পর্কে</span>
                        </Link>
                        <Link
                          href="/constitution"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <BookOpen className="w-4 h-4 text-emeraldMid" />
                          <span>গঠনতন্ত্র ও বিধিমালা</span>
                        </Link>
                        <Link
                          href="/committee"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <Users className="w-4 h-4 text-emeraldMid" />
                          <span>কমিটি ও ৯০+ সদস্য</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Activities Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setOpenDropdown("activities")}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((d) =>
                        d === "activities" ? null : "activities"
                      )
                    }
                    className={
                      isActivitiesActive
                        ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1 bg-emeraldDeep text-white shadow-xs"
                        : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                    }
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>কার্যক্রম</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                  </button>
                  {openDropdown === "activities" && (
                    <div className="absolute left-0 top-full pt-1.5 w-60 z-50">
                      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 space-y-0.5">
                        <Link
                          href="/business"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <Store className="w-4 h-4 text-emeraldMid" />
                          <span>ব্যবসা ও বাণিজ্যিক উদ্যোগ</span>
                        </Link>
                        <Link
                          href="/social"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <HeartPulse className="w-4 h-4 text-emeraldMid" />
                          <span>সামাজিক ও মানবিক কার্যক্রম</span>
                        </Link>
                        <Link
                          href="/projects"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emeraldLight hover:text-emeraldDeep"
                        >
                          <Briefcase className="w-4 h-4 text-emeraldMid" />
                          <span>সকল প্রজেক্ট ও আপডেট</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/accounts"
                  className={
                    pathname.startsWith("/accounts")
                      ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1.5 bg-emeraldDeep text-white shadow-xs"
                      : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                  }
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>হিসাব ও সিদ্ধান্ত</span>
                </Link>

                <Link
                  href="/notices"
                  className={
                    pathname.startsWith("/notices")
                      ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1.5 bg-emeraldDeep text-white shadow-xs"
                      : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                  }
                >
                  <Bell className="w-4 h-4" />
                  <span>নোটিশ</span>
                </Link>

                <Link
                  href="/contact"
                  className={
                    pathname.startsWith("/contact")
                      ? "px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all flex items-center gap-1.5 bg-emeraldDeep text-white shadow-xs"
                      : "px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-600 hover:text-emeraldDeep hover:bg-white"
                  }
                >
                  <Mail className="w-4 h-4" />
                  <span>যোগাযোগ</span>
                </Link>
              </nav>

              {/* Right Controls */}
              <div className="flex items-center gap-2">
                {user ? (
                  <div className="hidden sm:flex items-center gap-1.5">
                    <Link
                      href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                      className="inline-flex items-center gap-1.5 bg-emeraldLight hover:bg-emerald-100 text-emeraldDeep border border-emerald-200 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                    >
                      {user.role === "ADMIN" ? (
                        <ShieldCheck className="w-4 h-4 text-emeraldMid" />
                      ) : (
                        <UserCheck className="w-4 h-4 text-emeraldMid" />
                      )}
                      <span>
                        {user.role === "ADMIN"
                          ? "অ্যাডমিন প্যানেল"
                          : "আমার প্রোফাইল"}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      title="লগআউট"
                      aria-label="লগআউট"
                      className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openLoginModal({ mode: "member" })}
                    className="hidden sm:inline-flex items-center gap-1.5 bg-slate-100 hover:bg-emeraldLight text-emeraldDeep text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                  >
                    <LockKeyhole className="w-3.5 h-3.5 text-emeraldMid" />
                    <span>পিন লগইন</span>
                  </button>
                )}

                <Link
                  href="/payment"
                  className="hidden sm:inline-flex items-center gap-1.5 bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-xs transition-all shrink-0"
                >
                  <CreditCard className="w-4 h-4 text-amber-300" />
                  <span>পেমেন্ট</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden p-2.5 rounded-xl bg-slate-100 text-emeraldDeep hover:bg-emeraldLight transition-colors"
                  aria-label="মেনু খুলুন"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-xl max-h-[75vh] overflow-y-auto">
              {[
                { href: "/", label: "হোম (মূল পাতা)", icon: Home },
                { href: "/about", label: "আমাদের সম্পর্কে", icon: Building2 },
                { href: "/business", label: "ব্যবসা ও বাণিজ্যিক", icon: Store },
                { href: "/social", label: "সামাজিক ও মানবিক", icon: HeartPulse },
                { href: "/projects", label: "প্রজেক্টসমূহ", icon: Briefcase },
                { href: "/accounts", label: "বার্ষিক হিসাব ও ১০ সিদ্ধান্ত", icon: BarChart3 },
                { href: "/constitution", label: "গঠনতন্ত্র", icon: BookOpen },
                { href: "/notices", label: "নোটিশ বোর্ড", icon: Bell },
                { href: "/committee", label: "কমিটি ও সদস্য", icon: Users },
                { href: "/payment", label: "অনলাইন পেমেন্ট", icon: Wallet },
                { href: "/contact", label: "যোগাযোগ করুন", icon: Mail },
                {
                  href: user?.role === "ADMIN" ? "/admin" : "/dashboard",
                  label:
                    user?.role === "ADMIN"
                      ? "অ্যাডমিন প্যানেল"
                      : "সদস্য প্রোফাইল পোর্টাল",
                  icon: user?.role === "ADMIN" ? ShieldCheck : UserCheck,
                },
              ].map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={
                      active
                        ? "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold bg-emeraldDeep text-white"
                        : "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-emeraldLight"
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-2 border-t border-slate-100 flex gap-2">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 text-red-700 text-sm font-bold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>লগআউট ({user.name})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openLoginModal({ mode: "member" });
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emeraldLight text-emeraldDeep text-sm font-bold"
                  >
                    <LockKeyhole className="w-4 h-4" />
                    <span>সদস্য / অ্যাডমিন পিন লগইন</span>
                  </button>
                )}
              </div>
            </div>
          )}
          <ScrollProgressBar />
        </header>

        {/* Main Content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="no-print bg-emeraldDeep text-emerald-100 py-10 border-t-4 border-goldWarm mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="grid md:grid-cols-3 gap-8 pb-6 border-b border-white/15">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-emeraldMid/35 shadow-md border border-amber-300/60 shrink-0 p-1 flex items-center justify-center">
                  <Image
                    src="/logo.png"
                    alt="আল-আমানাহ পরিষদ লোগো"
                    width={42}
                    height={42}
                    className="object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    আল-আমানাহ পরিষদ বাংলাদেশ
                  </h3>
                  <p className="text-xs text-amber-300 mt-0.5">
                    ভ্রাতৃত্ব, বন্ধন, ঐক্য • স্থাপিত: ২০২৬ ইং
                  </p>
                  <p className="text-xs text-emerald-200/80 mt-2 leading-relaxed">
                    কুরআন ও সুন্নাহর আদর্শে পরিচালিত অরাজনৈতিক, সামাজিক,
                    ব্যবসায়িক ও মানবিক কল্যাণমূলক প্রতিষ্ঠান।
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <Link href="/about" className="hover:text-amber-300">
                  আমাদের সম্পর্কে
                </Link>
                <Link href="/business" className="hover:text-amber-300">
                  ব্যবসা ও বাণিজ্যিক
                </Link>
                <Link href="/social" className="hover:text-amber-300">
                  সামাজিক ও মানবিক
                </Link>
                <Link href="/projects" className="hover:text-amber-300">
                  প্রজেক্টসমূহ
                </Link>
                <Link href="/constitution" className="hover:text-amber-300">
                  গঠনতন্ত্র
                </Link>
                <Link href="/accounts" className="hover:text-amber-300">
                  হিসাব ও ১০ সিদ্ধান্ত
                </Link>
                <Link href="/notices" className="hover:text-amber-300">
                  নোটিশ বোর্ড
                </Link>
                <Link href="/contact" className="hover:text-amber-300">
                  যোগাযোগ করুন
                </Link>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                  নন্দীপাড়া, বাসাবো, ঢাকা
                </span>
                <a
                  href="tel:01898288200"
                  className="flex items-center gap-2 hover:text-amber-300"
                >
                  <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                  ০১৮৯৮-২৮৮২০০
                </a>
                <a
                  href="tel:01317863293"
                  className="flex items-center gap-2 hover:text-amber-300"
                >
                  <Calculator className="w-4 h-4 text-amber-300 shrink-0" />
                  হিসাব: ০১৩১৭৮৬৩২৯৩
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-emerald-200/80">
              <p>© ২০২৬ আল-আমানাহ পরিষদ বাংলাদেশ। সর্বস্বত্ব সংরক্ষিত।</p>
              <div className="flex items-center gap-4">
                <Link href="/admin" className="hover:text-amber-300 underline">
                  ক্যাশিয়ার / অ্যাডমিন প্যানেল
                </Link>
                <span>অরাজনৈতিক ও কল্যাণমূলক ডিজিটাল পোর্টাল</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Clean 5-Item Mobile Bottom Bar */}
        <nav
          aria-label="মোবাইল ন্যাভিগেশন"
          className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-2 py-1.5 grid grid-cols-5 gap-1"
        >
          {MOBILE_BOTTOM_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold text-emeraldDeep bg-emeraldLight"
                    : "flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium text-slate-500"
                }
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Global PIN Auth Modal */}
        <ModalShell
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          title="পিন দিয়ে লগইন"
          maxWidth="max-w-sm"
        >
          <div className="text-center mb-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emeraldDeep to-emeraldMid text-amber-300 flex items-center justify-center mx-auto mb-3 shadow-md">
              <LockKeyhole className="w-7 h-7" />
            </div>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl mb-3">
              <button
                type="button"
                onClick={() => {
                  setLoginMode("member");
                  setLoginError("");
                }}
                className={
                  loginMode === "member"
                    ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-emeraldDeep text-white"
                    : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600"
                }
              >
                সদস্য প্রোফাইল
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode("admin");
                  setLoginError("");
                }}
                className={
                  loginMode === "admin"
                    ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-emeraldDeep text-white"
                    : "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600"
                }
              >
                অ্যাডমিন প্যানেল
              </button>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {loginMode === "admin"
                ? "অ্যাডমিন পিন দিন"
                : loginMemberName || "সদস্য প্রোফাইল আনলক"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {loginMode === "admin"
                ? "অ্যাডমিন পিন দিলে সব সদস্যের হিসাব, পেমেন্ট যাচাই ও CMS ব্যবস্থাপনা আনলক হবে।"
                : "আপনার সদস্য নং ও ব্যক্তিগত পিন কোড দিয়ে লগইন করুন।"}
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            {loginMode === "member" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  সদস্য নং (১ থেকে ৯০+)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={loginMemberNo}
                  onChange={(e) => setLoginMemberNo(e.target.value)}
                  placeholder="যেমন: ০১ বা 25"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:border-emeraldMid outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                পিন কোড
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                required
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="••••"
                className="w-full text-center tracking-[0.35em] text-xl font-bold px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-emeraldMid outline-none bg-slate-50"
              />
            </div>

            {loginError && (
              <p className="text-xs font-semibold text-red-600 text-center bg-red-50 py-2 px-3 rounded-xl border border-red-200">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full bg-gradient-to-r from-emeraldDeep to-emeraldMid hover:brightness-110 disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-md transition-all text-sm"
            >
              {loginSubmitting ? "যাচাই হচ্ছে..." : "আনলক করুন"}
            </button>
          </form>
        </ModalShell>

        {/* Global Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`no-print fixed bottom-24 lg:bottom-6 right-4 z-50 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium flex items-center gap-2 ${
              toast.tone === "error"
                ? "bg-red-700 text-white border-red-400/50"
                : "bg-emeraldDeep text-white border-goldWarm/40"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{toast.msg}</span>
          </div>
        )}
      </div>
      )}
    </AppContext.Provider>
  );
}
