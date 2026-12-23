import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ProjectsView } from "@/components/projects/ProjectsView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্টসমূহ | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "মোরাবাহা ব্যবসা, কর্জে হাসানাহ তহবিল এবং কল্যাণ ফান্ডসহ চলমান ও পরিকল্পিত সকল প্রজেক্ট।",
};

export default async function ProjectsPage() {
  const rows = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });

  const projects = rows.map((p) => ({
    ...p,
    updates: JSON.parse(p.updatesJson || "[]"),
  }));

  return <ProjectsView projects={projects} />;
}
