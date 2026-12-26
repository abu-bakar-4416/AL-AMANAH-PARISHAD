import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { createVoucherSchema } from "@/lib/validation";
import { getOrganizationSummary } from "@/lib/queries";

export async function GET() {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "আয়-ব্যয় ও ভাউচার হিসাব দেখতে প্রথমে লগইন করুন" },
        { status: 401 }
      );
    }

    const summary = await getOrganizationSummary(2026);
    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/vouchers error:", err);
    return NextResponse.json(
      { error: "হিসাবের তথ্য লোড করা যায়নি" },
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
        { error: "আয়-ব্যয় ভাউচার যুক্ত করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createVoucherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ভাউচার তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { fundType, direction, category, description, amount, bookRange } =
      parsed.data;

    // Decision 3 guard: Welfare fund cannot be used for business expenses
    if (
      fundType === "WELFARE" &&
      direction === "EXPENSE" &&
      /ব্যবসা|মোরাবাহা|morabaha|business/i.test(`${category} ${description}`)
    ) {
      return NextResponse.json(
        {
          error:
            "সিদ্ধান্ত ৩ অনুযায়ী কল্যাণ ফান্ডের অর্থ ব্যবসায় ব্যবহার সম্পূর্ণ নিষিদ্ধ (শুধু শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণে ব্যয়যোগ্য)।",
        },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const count = await tx.voucher.count({ where: { direction } });
      const prefix = direction === "INCOME" ? "INC" : "VCH";
      const voucherNo = `${prefix}-2026-${String(count + 1).padStart(3, "0")}`;

      const voucher = await tx.voucher.create({
        data: {
          voucherNo,
          fundType,
          direction,
          bookRange: bookRange || "অফিশিয়াল এন্ট্রি",
          category,
          description,
          amount,
          recordedById: session.memberId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.memberId,
          actorName: session.name,
          action: "CREATE_VOUCHER",
          entityType: "VOUCHER",
          entityId: voucher.voucherNo,
          details: `${direction} ${fundType}: ${amount} BDT (${category})`,
        },
      });

      return voucher;
    });

    return NextResponse.json({ voucher: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/vouchers error:", err);
    return NextResponse.json(
      { error: "ভাউচার সংরক্ষণ করা যায়নি" },
      { status: 500 }
    );
  }
}
