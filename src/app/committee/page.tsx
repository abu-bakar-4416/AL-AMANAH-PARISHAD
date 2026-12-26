import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getPublicMembersDirectory } from "@/lib/queries";
import { CommitteeView } from "@/components/committee/CommitteeView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "পরিচালনা ও শুরা কমিটি",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর কার্যনির্বাহী পরিষদ ও শুরা কমিটির নেতৃত্ব এবং সদস্য ডিরেক্টরি।",
};

export default async function CommitteePage() {
  const [session, committeeRows, directory] = await Promise.all([
    getSession(),
    prisma.committeeMember.findMany({
      orderBy: [{ committeeType: "asc" }, { sortOrder: "asc" }],
    }),
    getPublicMembersDirectory(2026),
  ]);

  const isLoggedIn = Boolean(session);
  const sanitizeCommittee = (list: typeof committeeRows) =>
    isLoggedIn ? list : list.map((c) => ({ ...c, phone: "" }));

  const coreCommittee = sanitizeCommittee(
    committeeRows.filter((c) => c.committeeType === "CORE")
  );
  const shuraCommittee = sanitizeCommittee(
    committeeRows.filter((c) => c.committeeType === "SHURA")
  );
  const welfareCommittee = isLoggedIn
    ? committeeRows.filter((c) => c.committeeType === "WELFARE")
    : [];

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">লোড হচ্ছে...</div>}>
      <CommitteeView
        coreCommittee={coreCommittee}
        shuraCommittee={shuraCommittee}
        welfareCommittee={welfareCommittee}
        initialLoggedIn={isLoggedIn}
        initialDirectory={directory}
      />
    </Suspense>
  );
}
