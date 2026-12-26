import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getPublicMembersDirectory, getPublicOrgStats } from "@/lib/queries";
import { NoticesView } from "@/components/notices/NoticesView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "নোটিশ ও সদস্য তালিকা",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর অফিশিয়াল নোটিশ বোর্ড ও ২০২৬ সালের সদস্য তালিকা।",
};

export default async function NoticesPage() {
  const [notices, directory, stats] = await Promise.all([
    prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { id: "desc" }],
    }),
    getPublicMembersDirectory(2026),
    getPublicOrgStats(2026),
  ]);

  return (
    <NoticesView
      initialNotices={notices}
      initialDirectory={directory}
      counts={{ cat1: stats.cat1, cat2: stats.cat2, cat3: stats.cat3 }}
    />
  );
}
