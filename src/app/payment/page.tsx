import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicMembersDirectory } from "@/lib/queries";
import { PaymentPortalView } from "@/components/payment/PaymentPortalView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "মাসিক চাঁদা ও পেমেন্ট পোর্টাল",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর সদস্যদের মাসিক চাঁদা জমা দেওয়ার অনলাইন পেমেন্ট পোর্টাল।",
};

export default async function PaymentPage() {
  const members = await getPublicMembersDirectory(2026);

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">লোড হচ্ছে...</div>}>
      <PaymentPortalView members={members} />
    </Suspense>
  );
}
