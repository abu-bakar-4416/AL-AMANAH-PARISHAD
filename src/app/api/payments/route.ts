import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { createPaymentSchema } from "@/lib/validation";
import { formatMemberNoBn, toBnDigits } from "@/lib/bengali";

export async function GET(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session) {
      return NextResponse.json({ payments: [] });
    }

    const statusFilter = req.nextUrl.searchParams.get("status");
    const where: Record<string, unknown> = {};

    if (!isAdminRole(session.role)) {
      where.memberId = session.memberId;
    }
    if (
      statusFilter &&
      ["PENDING", "VERIFIED", "REJECTED"].includes(statusFilter)
    ) {
      where.status = statusFilter;
    }

    const payments = await prisma.payment.findMany({
      where,
      include: {
        member: {
          select: { memberNo: true, name: true, district: true, shares: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      payments: payments.map((p) => ({
        ...p,
        targetMonths: JSON.parse(p.targetMonths || "[]") as number[],
        memberNoBn: formatMemberNoBn(p.member.memberNo),
      })),
    });
  } catch (err) {
    console.error("GET /api/payments error:", err);
    return NextResponse.json(
      { error: "পেমেন্ট তালিকা লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "পেমেন্ট রিকোয়েস্ট পাঠাতে প্রথমে সদস্য পিন দিয়ে লগইন করুন" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "পেমেন্ট তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isAdmin = isAdminRole(session.role);

    if (!isAdmin && data.memberNo !== session.memberNo) {
      return NextResponse.json(
        { error: "সাধারণ সদস্য শুধু নিজের সদস্য নম্বরের নামে পেমেন্ট পাঠাতে পারবেন" },
        { status: 403 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { memberNo: data.memberNo },
      include: {
        contributions: {
          where: { year: 2026 },
        },
      },
    });

    if (!member || member.memberNo <= 0) {
      return NextResponse.json(
        { error: "সঠিক সদস্য নং খুঁজে পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    // Decision 2: 2027 savings cannot be collected until all 12 months of 2026 are paid
    if (data.targetYear >= 2027) {
      const paid2026Count = member.contributions.filter(
        (c) => c.status === "PAID"
      ).length;
      if (paid2026Count < 12) {
        return NextResponse.json(
          {
            error: `সিদ্ধান্ত ২ অনুযায়ী ২০২৬ সালের পূর্ণ ১২ মাস পরিশোধের পরই ২০২৭ সালের সঞ্চয় নেওয়া হবে (বর্তমানে পরিশোধিত: ${toBnDigits(paid2026Count)}/১২ মাস)।`,
          },
          { status: 400 }
        );
      }
    }

    const existingTrx = await prisma.payment.findUnique({
      where: { trxId: data.trxId },
    });
    if (existingTrx) {
      return NextResponse.json(
        {
          error: `এই ট্রানজেকশন আইডি (${data.trxId}) ইতোমধ্যে রশিদ নং ${existingTrx.receiptNo}-এ জমা দেওয়া হয়েছে।`,
        },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const totalCount = await tx.payment.count();
      const seq = String(totalCount + 1).padStart(4, "0");
      const receiptNo = `AAP-${data.targetYear}-${seq}`;

      const payment = await tx.payment.create({
        data: {
          receiptNo,
          memberId: member.id,
          paymentType: data.paymentType,
          paymentMethod: data.paymentMethod,
          senderNumber: data.senderNumber,
          trxId: data.trxId,
          amount: data.amount,
          targetYear: data.targetYear,
          targetMonths: JSON.stringify(data.targetMonths),
          periodLabel: data.periodLabel,
          status: "PENDING",
        },
        include: {
          member: {
            select: { memberNo: true, name: true, district: true, shares: true },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: member.id,
          actorName: member.name,
          action: "SUBMIT_PAYMENT",
          entityType: "PAYMENT",
          entityId: payment.receiptNo,
          details: `Submitted ${payment.amount} BDT via ${payment.paymentMethod} (${payment.trxId})`,
        },
      });

      return payment;
    });

    return NextResponse.json(
      {
        payment: {
          ...created,
          targetMonths: data.targetMonths,
          memberNoBn: formatMemberNoBn(created.member.memberNo),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/payments error:", err);
    return NextResponse.json(
      { error: "পেমেন্ট সংরক্ষণ করতে সমস্যা হয়েছে" },
      { status: 500 }
    );
  }
}
