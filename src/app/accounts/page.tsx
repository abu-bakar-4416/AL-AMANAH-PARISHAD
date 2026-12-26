import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { getOrganizationSummary } from "@/lib/queries";
import { AccountsView } from "@/components/accounts/AccountsView";
import { LoginPromptPanel } from "@/components/auth/LoginPromptPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "আয়-ব্যয় ও অডিট হিসাব",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর আয়-ব্যয় ভাউচার, অডিট হিসাব ও ক্যাশ ব্যালেন্স।",
};

export default async function AccountsPage() {
  const session = await getSession();
  if (!session) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoginPromptPanel
          title="আয়-ব্যয় ও অডিট হিসাব (সদস্যদের জন্য সংরক্ষিত)"
          description="সংগঠনের আয়-ব্যয় ভাউচার, মোট আয়, মোট ব্যয় এবং ক্যাশ ব্যালেন্স শুধুমাত্র লগইন করা সদস্যরা দেখতে পারবেন।"
        />
      </div>
    );
  }

  const summary = await getOrganizationSummary(2026);
  return (
    <AccountsView
      totalIncome={summary.totalIncome}
      totalExpense={summary.totalExpense}
      netCash={summary.netCash}
      incomeVouchers={summary.incomeVouchers}
      expenseVouchers={summary.expenseVouchers}
    />
  );
}
