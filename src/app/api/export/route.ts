import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { formatMemberNoBn, formatPaidPeriodLabel } from "@/lib/bengali";

export async function GET(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "ডাটা এক্সপোর্ট করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const format = req.nextUrl.searchParams.get("format") || "csv";
    const members = await prisma.member.findMany({
      where: { memberNo: { gt: 0 } },
      include: {
        contributions: {
          where: { year: 2026, status: "PAID" },
          orderBy: { month: "asc" },
        },
      },
      orderBy: { memberNo: "asc" },
    });

    if (format === "json") {
      const [payments, projects, vouchers, notices] = await Promise.all([
        prisma.payment.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.project.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.voucher.findMany({ orderBy: { entryDate: "asc" } }),
        prisma.notice.findMany({ orderBy: { id: "asc" } }),
      ]);

      return new NextResponse(
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            M: members.map((m) => ({
              no: m.memberNo,
              name: m.name,
              dist: m.district,
              phone: m.phone || "নেই",
              sh: m.shares,
              pd: m.contributions.length,
              months: m.contributions.map((c) => c.month),
            })),
            P: payments,
            PJ: projects,
            V: vouchers,
            N: notices,
          },
          null,
          2
        ),
        {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition":
              'attachment; filename="al-amanah-backup-2026.json"',
          },
        }
      );
    }

    const rows = [
      [
        "MemberNo",
        "Name",
        "District",
        "Shares",
        "Phone",
        "PaidMonths",
        "DueMonths",
        "Period",
      ],
      ...members.map((m) => {
        const paidMonths = m.contributions.map((c) => c.month);
        const period =
          m.legacyPeriodNote && paidMonths.length === 0
            ? m.legacyPeriodNote
            : formatPaidPeriodLabel(paidMonths);
        return [
          formatMemberNoBn(m.memberNo),
          m.name,
          m.district,
          m.shares,
          m.phone || "নেই",
          paidMonths.length,
          Math.max(0, 12 - paidMonths.length),
          period,
        ];
      }),
    ];

    const csv =
      "\uFEFF" +
      rows
        .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","))
        .join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="al-amanah-members-2026.csv"',
      },
    });
  } catch (err) {
    console.error("GET /api/export error:", err);
    return NextResponse.json(
      { error: "ডাটা এক্সপোর্ট করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
