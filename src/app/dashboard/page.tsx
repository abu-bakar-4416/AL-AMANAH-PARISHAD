import type { Metadata } from "next";
import { MemberDashboardView } from "@/components/dashboard/MemberDashboardView";

export const metadata: Metadata = {
  title: "সদস্য ড্যাশবোর্ড",
  description: "সদস্যের ব্যক্তিগত পেমেন্ট রেকর্ড, শেয়ার হিসাব ও ডাউনলোড পোর্টাল।",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <MemberDashboardView />;
}
