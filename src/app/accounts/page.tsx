import type { Metadata } from "next";
import { getOrganizationSummary } from "@/lib/queries";
import { AccountsView } from "@/components/accounts/AccountsView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "আয়-ব্যয় ও অডিট হিসাব",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর আয়-ব্যয় ভাউচার, অডিট হিসাব ও ক্যাশ ব্যালেন্স।",
};

export default async function AccountsPage() {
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
