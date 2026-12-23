import type { Metadata } from "next";
import { AdminConsoleView } from "@/components/admin/AdminConsoleView";

export const metadata: Metadata = {
  title: "অ্যাডমিন কন্ট্রোল প্যানেল",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর অ্যাডমিন কনসোল।",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsoleView />;
}
