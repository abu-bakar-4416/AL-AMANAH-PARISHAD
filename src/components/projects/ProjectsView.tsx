"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  HeartHandshake,
  HeartPulse,
  Sprout,
} from "lucide-react";
import {
  AnimatedProgressBar,
  FadeIn,
  ModalShell,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/ui/MotionPrimitives";
import { toBnDigits } from "@/lib/bengali";

export interface ProjectUpdateItem {
  date: string;
  note: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  category: string;
  status: string;
  progress: number;
  budgetLabel: string;
  icon: string;
  imageUrl?: string | null;
  publishedDateLabel: string;
  shortDesc: string;
  fullDesc: string;
  updates?: ProjectUpdateItem[];
}

function ProjectIcon({ name }: { name: string }) {
  if (name === "heart-handshake") return <HeartHandshake className="w-6 h-6" />;
  if (name === "heart-pulse") return <HeartPulse className="w-6 h-6" />;
  return <Sprout className="w-6 h-6" />;
}

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "সব প্রজেক্ট",
  BUSINESS: "ব্যবসা ও বাণিজ্যিক",
  SOCIAL: "সামাজিক কল্যাণ",
  HUMANITARIAN: "মানবিক সহায়তা",
};

export function ProjectsView({ projects }: { projects: ProjectItem[] }) {
  const [category, setCategory] = useState<string>("ALL");
  const [active, setActive] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => {
    if (category === "ALL") return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  return (
    <FadeIn className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="inline-block text-emeraldMid font-bold text-xs sm:text-sm bg-emeraldLight px-3.5 py-1 rounded-full mb-2">
          বিনিয়োগ, সামাজিক ও মানবিক উদ্যোগ
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-emeraldDeep">
          চলমান ও ভবিষ্যৎ প্রজেক্টসমূহ
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          ২০ নভেম্বর ২০২৬ সভার সিদ্ধান্ত ও অডিট রিপোর্ট অনুযায়ী প্রকৃত বিনিয়োগ ও
          কল্যাণ কার্যক্রম
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-7">
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={
              category === key
                ? "px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emeraldDeep text-white transition-all"
                : "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-emeraldMid transition-all"
            }
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          এই ক্যাটাগরিতে এখনো কোনো প্রজেক্ট যুক্ত করা হয়নি।
        </div>
      ) : (
        <ScrollStagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => {
            const isActive = p.status === "চলমান";
            return (
              <ScrollStaggerItem key={p.id} hoverLift>
                <div className="h-full bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-44 object-cover rounded-2xl mb-4 border border-slate-100"
                    />
                  )}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-emeraldLight text-emeraldMid flex items-center justify-center">
                      <ProjectIcon name={p.icon} />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          isActive
                            ? "bg-emerald-100 text-emeraldDeep"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </span>
                    </div>
                  </div>
                  <h2 className="text-lg font-bold text-emeraldDeep mb-2">
                    {p.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {p.shortDesc}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-3">
                    <Calendar className="w-3.5 h-3.5 text-emeraldMid" />
                    <span>প্রকাশ: {p.publishedDateLabel}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>{p.budgetLabel}</span>
                    <span className="text-emeraldMid">
                      {toBnDigits(p.progress)}%
                    </span>
                  </div>
                  <AnimatedProgressBar
                    percent={p.progress}
                    trackClassName="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-5"
                    fillClassName="h-full bg-gradient-to-r from-emeraldDeep to-emeraldMid rounded-full"
                  />
                  <button
                    type="button"
                    onClick={() => setActive(p)}
                    className="w-full py-2.5 rounded-xl bg-emeraldLight hover:bg-emeraldDeep text-emeraldDeep hover:text-white font-semibold text-sm transition-colors"
                  >
                    বিস্তারিত দেখুন
                  </button>
                </div>
                </div>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStagger>
      )}

      <ModalShell
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title}
      >
        {active && (
          <div className="space-y-4">
            {active.imageUrl && (
              <img
                src={active.imageUrl}
                alt={active.title}
                className="w-full h-48 object-cover rounded-2xl border border-slate-100"
              />
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
                  active.status === "চলমান"
                    ? "bg-emerald-100 text-emeraldDeep"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {active.status}
              </span>
              <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                {CATEGORY_LABELS[active.category] || active.category}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-emeraldDeep mb-1">
                {active.title}
              </h3>
              <p className="text-xs text-slate-500">
                {active.budgetLabel} • অগ্রগতি: {toBnDigits(active.progress)}% •{" "}
                {active.publishedDateLabel}
              </p>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {active.fullDesc}
            </p>
            {active.updates && active.updates.length > 0 && (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-bold text-emeraldDeep">
                  প্রজেক্ট আপডেটসমূহ:
                </div>
                {active.updates.map((u, idx) => (
                  <div
                    key={idx}
                    className="text-xs text-slate-700 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emeraldMid shrink-0 mt-0.5" />
                    <span>
                      <strong>{u.date}:</strong> {u.note}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setActive(null)}
              className="w-full bg-emeraldDeep hover:bg-emeraldMid text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
            >
              বন্ধ করুন
            </button>
          </div>
        )}
      </ModalShell>
    </FadeIn>
  );
}
