import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession, isAdminRole } from "@/lib/auth";
import { getPublicMembersDirectory } from "@/lib/queries";
import { PaymentPortalView } from "@/components/payment/PaymentPortalView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "মাসিক চাঁদা ও পেমেন্ট পোর্টাল",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর সদস্যদের মাসিক চাঁদা জমা দেওয়ার অনলাইন পেমেন্ট পোর্টাল।",
};

export default async function PaymentPage() {
  const session = await getSession();
  const directory = session ? await getPublicMembersDirectory(2026) : [];
  const members =
    session && !isAdminRole(session.role)
      ? directory.filter((m) => m.memberNo === session.memberNo)
      : directory;

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">লোড হচ্ছে...</div>}>
      <PaymentPortalView
        members={members}
        initialUser={
          session
            ? {
                memberId: session.memberId,
                memberNo: session.memberNo,
                name: session.name,
                role: session.role,
              }
            : null
        }
      />
    </Suspense>
  );
}
