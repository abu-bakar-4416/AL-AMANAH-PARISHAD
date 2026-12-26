import { prisma } from "./db";
import { getDividendCategory } from "./domain";
import { formatMemberNoBn, formatPaidPeriodLabel } from "./bengali";

export async function getPublicOrgStats(year = 2026) {
  const members = await prisma.member.findMany({
    where: { memberNo: { gt: 0 } },
    include: {
      contributions: {
        where: { year },
        orderBy: { month: "asc" },
      },
    },
    orderBy: { memberNo: "asc" },
  });

  let totalShares = 0;
  let totalPaidMonths = 0;
  let cat1 = 0;
  let cat2 = 0;
  let cat3 = 0;

  for (const m of members) {
    totalShares += m.shares;
    const paidMonths = m.contributions.filter((c) => c.status === "PAID").length;
    totalPaidMonths += paidMonths;
    const cat = getDividendCategory(paidMonths);
    if (cat === "cat1") cat1++;
    else if (cat === "cat2") cat2++;
    else cat3++;
  }

  const totalMembers = members.length;
  const totalTargetMonths = totalMembers * 12;
  const savingsPct = Math.min(
    100,
    Math.round((totalPaidMonths / Math.max(1, totalTargetMonths)) * 100)
  );

  return {
    totalMembers,
    totalShares,
    totalPaidMonths,
    totalTargetMonths,
    savingsPct,
    cat1,
    cat2,
    cat3,
  };
}

export async function getOrganizationSummary(year = 2026) {
  const [stats, vouchers, pendingPaymentsCount] = await Promise.all([
    getPublicOrgStats(year),
    prisma.voucher.findMany({
      orderBy: { entryDate: "asc" },
    }),
    prisma.payment.count({
      where: { status: "PENDING" },
    }),
  ]);

  const incomeVouchers = vouchers.filter((v) => v.direction === "INCOME");
  const expenseVouchers = vouchers.filter((v) => v.direction === "EXPENSE");
  const totalIncome = incomeVouchers.reduce((s, v) => s + v.amount, 0);
  const totalExpense = expenseVouchers.reduce((s, v) => s + v.amount, 0);
  const netCash = totalIncome - totalExpense;

  return {
    ...stats,
    totalIncome,
    totalExpense,
    netCash,
    pendingPaymentsCount,
    incomeVouchers,
    expenseVouchers,
  };
}

export async function getPublicMembersDirectory(year = 2026) {
  const members = await prisma.member.findMany({
    where: { memberNo: { gt: 0 } },
    select: {
      id: true,
      memberNo: true,
      name: true,
      district: true,
      shares: true,
      isFounder: true,
      contributions: {
        where: { year, status: "PAID" },
        select: { month: true },
      },
    },
    orderBy: { memberNo: "asc" },
  });

  return members.map((m) => {
    const paidCount = m.contributions.length;
    return {
      id: m.id,
      memberNo: m.memberNo,
      memberNoBn: formatMemberNoBn(m.memberNo),
      name: m.name,
      district: m.district,
      shares: m.shares,
      isFounder: m.isFounder,
      paidCount,
      category: getDividendCategory(paidCount),
    };
  });
}

export async function getMemberFullProfile(memberId: number, year = 2026) {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: {
      contributions: {
        where: { year },
        orderBy: { month: "asc" },
      },
      payments: {
        orderBy: { createdAt: "desc" },
        take: 25,
      },
    },
  });
  if (!member) return null;

  const paidMonths = member.contributions
    .filter((c) => c.status === "PAID")
    .map((c) => c.month);

  return {
    id: member.id,
    memberNo: member.memberNo,
    memberNoBn: formatMemberNoBn(member.memberNo),
    name: member.name,
    district: member.district,
    phone: member.phone,
    shares: member.shares,
    role: member.role,
    isFounder: member.isFounder,
    joinedYear: member.joinedYear,
    paidMonths,
    paidCount: paidMonths.length,
    dueCount: Math.max(0, 12 - paidMonths.length),
    category: getDividendCategory(paidMonths.length),
    periodSummary:
      member.legacyPeriodNote && paidMonths.length === 0
        ? member.legacyPeriodNote
        : formatPaidPeriodLabel(paidMonths),
    contributions: member.contributions,
    payments: member.payments,
  };
}
