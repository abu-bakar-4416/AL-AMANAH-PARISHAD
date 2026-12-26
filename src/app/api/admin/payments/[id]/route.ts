import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { verifyPaymentSchema } from "@/lib/validation";
import {
  formatMemberNoBn,
  formatPaidPeriodLabel,
} from "@/lib/bengali";
import { SHARE_UNIT_AMOUNT, WELFARE_MONTHLY_AMOUNT } from "@/lib/domain";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "পেমেন্ট যাচাই করার জন্য অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const { id: rawId } = await context.params;
    const paymentId = Number.parseInt(rawId, 10);
    if (!Number.isInteger(paymentId) || paymentId < 1) {
      return NextResponse.json({ error: "অবৈধ পেমেন্ট আইডি" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { member: true },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "পেমেন্ট রেকর্ড পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    if (payment.status !== "PENDING") {
      return NextResponse.json(
        { error: "এই পেমেন্টটি ইতোমধ্যে প্রক্রিয়াজাত করা হয়েছে" },
        { status: 409 }
      );
    }

    const { action, rejectionReason, targetMonths, targetYear } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (action === "reject") {
        const rejected = await tx.payment.update({
          where: { id: paymentId },
          data: {
            status: "REJECTED",
            rejectionReason: rejectionReason || "তথ্য/TrxID অমিল",
            verifiedById: session.memberId,
            verifiedAt: new Date(),
          },
          include: {
            member: {
              select: { memberNo: true, name: true, district: true, shares: true },
            },
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: session.memberId,
            actorName: session.name,
            action: "REJECT_PAYMENT",
            entityType: "PAYMENT",
            entityId: payment.receiptNo,
            details: rejectionReason || "Rejected by admin",
          },
        });

        return rejected;
      }

      const year = targetYear ?? payment.targetYear;
      const storedMonths = JSON.parse(payment.targetMonths || "[]") as number[];
      let monthsToMark =
        targetMonths && targetMonths.length > 0 ? targetMonths : storedMonths;

      // If no specific months were selected at submission, auto-pick next unpaid months for the year
      if (monthsToMark.length === 0) {
        const existingYearContribs = await tx.monthlyContribution.findMany({
          where: { memberId: payment.memberId, year, status: "PAID" },
          select: { month: true },
        });
        const paidSet = new Set(existingYearContribs.map((c) => c.month));
        const nextUnpaid = Array.from({ length: 12 }, (_, i) => i + 1).find(
          (m) => !paidSet.has(m)
        );
        if (nextUnpaid) monthsToMark = [nextUnpaid];
      }

      for (const m of monthsToMark) {
        await tx.monthlyContribution.upsert({
          where: {
            memberId_year_month: {
              memberId: payment.memberId,
              year,
              month: m,
            },
          },
          update: {
            status: "PAID",
            paidAt: new Date(),
            paymentId: payment.id,
          },
          create: {
            memberId: payment.memberId,
            year,
            month: m,
            shareCount: payment.member.shares,
            shareAmount: payment.member.shares * SHARE_UNIT_AMOUNT,
            welfareAmount: WELFARE_MONTHLY_AMOUNT,
            status: "PAID",
            paidAt: new Date(),
            paymentId: payment.id,
          },
        });
      }

      const allPaidForYear = await tx.monthlyContribution.findMany({
        where: { memberId: payment.memberId, year, status: "PAID" },
        select: { month: true },
        orderBy: { month: "asc" },
      });

      await tx.member.update({
        where: { id: payment.memberId },
        data: {
          legacyPeriodNote: formatPaidPeriodLabel(
            allPaidForYear.map((c) => c.month)
          ),
        },
      });

      await tx.voucher.upsert({
        where: { voucherNo: payment.receiptNo },
        update: {},
        create: {
          voucherNo: payment.receiptNo,
          fundType: payment.paymentType.includes("কল্যাণ") ? "WELFARE" : "GENERAL",
          direction: "INCOME",
          bookRange: `অনলাইন রশিদ • ${payment.paymentMethod.toUpperCase()}`,
          category: payment.paymentType,
          description: `সদস্য নং-${formatMemberNoBn(payment.member.memberNo)} (${payment.member.name}) • ${payment.periodLabel} • Trx: ${payment.trxId}`,
          amount: payment.amount,
          entryDate: new Date(),
          recordedById: session.memberId,
        },
      });

      const verified = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: "VERIFIED",
          targetYear: year,
          targetMonths: JSON.stringify(monthsToMark),
          verifiedById: session.memberId,
          verifiedAt: new Date(),
        },
        include: {
          member: {
            select: { memberNo: true, name: true, district: true, shares: true },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.memberId,
          actorName: session.name,
          action: "VERIFY_PAYMENT",
          entityType: "PAYMENT",
          entityId: payment.receiptNo,
          details: `Verified ${payment.amount} BDT for member #${payment.member.memberNo}, months=${JSON.stringify(monthsToMark)}`,
        },
      });

      return verified;
    });

    return NextResponse.json({
      payment: {
        ...updated,
        targetMonths: JSON.parse(updated.targetMonths || "[]") as number[],
        memberNoBn: formatMemberNoBn(updated.member.memberNo),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/payments/[id] error:", err);
    return NextResponse.json(
      { error: "পেমেন্ট যাচাই সম্পন্ন করা যায়নি" },
      { status: 500 }
    );
  }
}
