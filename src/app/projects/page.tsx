import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { sanitizeProjectForViewer } from "@/lib/privacy";
import { ProjectsView } from "@/components/projects/ProjectsView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্টসমূহ | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "মোরাবাহা ব্যবসা, কর্জে হাসানাহ তহবিল এবং কল্যাণ ফান্ডসহ চলমান ও পরিকল্পিত সকল প্রজেক্ট।",
};

export default async function ProjectsPage() {
  const [session, rows] = await Promise.all([
    getSession(),
    prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    }),
  ]);

  const isLoggedIn = Boolean(session);
  const projects = rows.map((p) => sanitizeProjectForViewer(p, isLoggedIn));

  return <ProjectsView projects={projects} />;
}
