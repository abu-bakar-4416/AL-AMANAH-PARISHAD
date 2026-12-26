import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { createMemberSchema } from "@/lib/validation";
import { hashPin } from "@/lib/crypto";
import { generateTemporaryPin } from "@/lib/pin-policy";
import { formatMemberNoBn, formatPaidPeriodLabel } from "@/lib/bengali";
import {
  getDividendCategory,
  SHARE_UNIT_AMOUNT,
  WELFARE_MONTHLY_AMOUNT,
} from "@/lib/domain";
import { getPublicMembersDirectory } from "@/lib/queries";

export async function GET(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    const yearParam = Number.parseInt(
      req.nextUrl.searchParams.get("year") || "2026",
      10
    );
    const year = Number.isInteger(yearParam) ? yearParam : 2026;

    if (session && isAdminRole(session.role)) {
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

      return NextResponse.json({
        isAdmin: true,
        members: members.map((m) => {
          const paidMonths = m.contributions
            .filter((c) => c.status === "PAID")
            .map((c) => c.month);
          return {
            id: m.id,
            memberNo: m.memberNo,
            memberNoBn: formatMemberNoBn(m.memberNo),
            name: m.name,
            district: m.district,
            phone: m.phone,
            shares: m.shares,
            isFounder: m.isFounder,
            paidMonths,
            paidCount: paidMonths.length,
            dueCount: Math.max(0, 12 - paidMonths.length),
            category: getDividendCategory(paidMonths.length),
            periodSummary:
              m.legacyPeriodNote && paidMonths.length === 0
                ? m.legacyPeriodNote
                : formatPaidPeriodLabel(paidMonths),
          };
        }),
      });
    }

    const directory = await getPublicMembersDirectory(year);
    return NextResponse.json({
      isAdmin: false,
      members: directory,
    });
  } catch (err) {
    console.error("GET /api/members error:", err);
    return NextResponse.json(
      { error: "সদস্য তালিকা লোড করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "নতুন সদস্য যুক্ত করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "সদস্যের তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { name, district, phone, shares, paidMonthsCount } = parsed.data;
    const paidMonths = Array.from({ length: paidMonthsCount }, (_, i) => i + 1);
    const periodSummary = formatPaidPeriodLabel(paidMonths);

    const created = await prisma.$transaction(async (tx) => {
      const lastMember = await tx.member.findFirst({
        orderBy: { memberNo: "desc" },
        select: { memberNo: true },
      });
      const nextMemberNo = Math.max(1, (lastMember?.memberNo ?? 0) + 1);
      const temporaryPin = generateTemporaryPin({
        memberNo: nextMemberNo,
        phone,
      });

      const member = await tx.member.create({
        data: {
          memberNo: nextMemberNo,
          name,
          district,
          phone,
          shares,
          pinHash: hashPin(temporaryPin),
          mustChangePin: true,
          tokenVersion: 1,
          role: "MEMBER",
          legacyPeriodNote: periodSummary,
          joinedYear: 2026,
        },
      });

      await tx.monthlyContribution.createMany({
        data: Array.from({ length: 12 }, (_, idx) => {
          const month = idx + 1;
          const isPaid = month <= paidMonthsCount;
          return {
            memberId: member.id,
            year: 2026,
            month,
            shareCount: shares,
            shareAmount: shares * SHARE_UNIT_AMOUNT,
            welfareAmount: WELFARE_MONTHLY_AMOUNT,
            status: isPaid ? "PAID" : "UNPAID",
            paidAt: isPaid ? new Date() : null,
          };
        }),
      });

      await tx.auditLog.create({
        data: {
          actorId: session.memberId,
          actorName: session.name,
          action: "CREATE_MEMBER",
          entityType: "MEMBER",
          entityId: String(member.memberNo),
          details: `Added member #${member.memberNo} (${member.name}) with ${shares} share(s), ${paidMonthsCount} paid month(s).`,
        },
      });

      return { member, temporaryPin };
    });

    return NextResponse.json(
      {
        temporaryPin: created.temporaryPin,
        member: {
          id: created.member.id,
          memberNo: created.member.memberNo,
          memberNoBn: formatMemberNoBn(created.member.memberNo),
          name: created.member.name,
          district: created.member.district,
          phone: created.member.phone,
          shares: created.member.shares,
          paidCount: paidMonthsCount,
          category: getDividendCategory(paidMonthsCount),
          periodSummary,
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/members error:", err);
    return NextResponse.json(
      { error: "নতুন সদস্য সংরক্ষণ করা যায়নি" },
      { status: 500 }
    );
  }
}
