import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { updateMemberSchema } from "@/lib/validation";
import { getMemberFullProfile } from "@/lib/queries";
import { SHARE_UNIT_AMOUNT } from "@/lib/domain";
import { formatPaidPeriodLabel } from "@/lib/bengali";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ memberNo: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const { memberNo: rawNo } = await context.params;
    const memberNo = Number.parseInt(rawNo, 10);
    if (!Number.isInteger(memberNo) || memberNo < 1) {
      return NextResponse.json({ error: "অবৈধ সদস্য নং" }, { status: 400 });
    }

    const session = await getSession();
    if (
      !session ||
      (!isAdminRole(session.role) && session.memberNo !== memberNo)
    ) {
      return NextResponse.json(
        { error: "সদস্য প্রোফাইল দেখতে পিন দিয়ে লগইন করুন" },
        { status: 401 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { memberNo },
      select: { id: true },
    });
    if (!member) {
      return NextResponse.json({ error: "সদস্য পাওয়া যায়নি" }, { status: 404 });
    }

    const year = Number.parseInt(
      req.nextUrl.searchParams.get("year") || "2026",
      10
    );
    const profile = await getMemberFullProfile(
      member.id,
      Number.isInteger(year) ? year : 2026
    );
    return NextResponse.json({ profile });
  } catch (err) {
    console.error("GET /api/members/[memberNo] error:", err);
    return NextResponse.json(
      { error: "সদস্য প্রোফাইল লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ memberNo: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const { memberNo: rawNo } = await context.params;
    const memberNo = Number.parseInt(rawNo, 10);
    if (!Number.isInteger(memberNo) || memberNo < 1) {
      return NextResponse.json({ error: "অবৈধ সদস্য নং" }, { status: 400 });
    }

    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "লগইন প্রয়োজন" }, { status: 401 });
    }

    const isAdmin = isAdminRole(session.role);
    if (!isAdmin && session.memberNo !== memberNo) {
      return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "আপডেট তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const existing = await prisma.member.findUnique({ where: { memberNo } });
    if (!existing) {
      return NextResponse.json({ error: "সদস্য পাওয়া যায়নি" }, { status: 404 });
    }

    const { name, district, phone, shares, paidMonths, year } = parsed.data;

    // Non-admin members may only update their own share count (Decision 8)
    if (!isAdmin && (name !== undefined || district !== undefined || phone !== undefined || paidMonths !== undefined)) {
      return NextResponse.json(
        { error: "সাধারণ সদস্য শুধু নিজস্ব শেয়ার সংখ্যা আপডেট করতে পারবেন" },
        { status: 403 }
      );
    }

    await prisma.$transaction(async (tx) => {
      const updateData: Record<string, unknown> = {};
      if (isAdmin && name !== undefined) updateData.name = name;
      if (isAdmin && district !== undefined) updateData.district = district;
      if (isAdmin && phone !== undefined) updateData.phone = phone;
      if (shares !== undefined) updateData.shares = shares;

      if (shares !== undefined) {
        await tx.monthlyContribution.updateMany({
          where: { memberId: existing.id, year, status: "UNPAID" },
          data: {
            shareCount: shares,
            shareAmount: shares * SHARE_UNIT_AMOUNT,
          },
        });
      }

      if (isAdmin && paidMonths !== undefined) {
        const paidSet = new Set(paidMonths);
        for (let m = 1; m <= 12; m++) {
          const isPaid = paidSet.has(m);
          await tx.monthlyContribution.upsert({
            where: {
              memberId_year_month: {
                memberId: existing.id,
                year,
                month: m,
              },
            },
            update: {
              status: isPaid ? "PAID" : "UNPAID",
              paidAt: isPaid ? new Date() : null,
            },
            create: {
              memberId: existing.id,
              year,
              month: m,
              shareCount: shares ?? existing.shares,
              shareAmount: (shares ?? existing.shares) * SHARE_UNIT_AMOUNT,
              welfareAmount: 20,
              status: isPaid ? "PAID" : "UNPAID",
              paidAt: isPaid ? new Date() : null,
            },
          });
        }
        updateData.legacyPeriodNote = formatPaidPeriodLabel(paidMonths);
      }

      if (Object.keys(updateData).length > 0) {
        await tx.member.update({
          where: { id: existing.id },
          data: updateData,
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: session.memberId,
          actorName: session.name,
          action: "UPDATE_MEMBER",
          entityType: "MEMBER",
          entityId: String(memberNo),
          details: JSON.stringify({ shares, paidMonths, name, district }),
        },
      });
    });

    const profile = await getMemberFullProfile(existing.id, year);
    return NextResponse.json({ profile });
  } catch (err) {
    console.error("PATCH /api/members/[memberNo] error:", err);
    return NextResponse.json(
      { error: "সদস্যের তথ্য আপডেট করা যায়নি" },
      { status: 500 }
    );
  }
}
