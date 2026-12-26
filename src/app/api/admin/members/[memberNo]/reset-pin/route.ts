import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { hashPin } from "@/lib/crypto";
import { generateTemporaryPin } from "@/lib/pin-policy";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ memberNo: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "পিন রিসেট করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const { memberNo: rawNo } = await context.params;
    const memberNo = Number.parseInt(rawNo, 10);
    if (!Number.isInteger(memberNo) || memberNo < 1) {
      return NextResponse.json({ error: "অবৈধ সদস্য নং" }, { status: 400 });
    }

    const target = await prisma.member.findUnique({ where: { memberNo } });
    if (!target) {
      return NextResponse.json(
        { error: "সদস্য খুঁজে পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    const temporaryPin = generateTemporaryPin({
      memberNo: target.memberNo,
      phone: target.phone,
    });

    await prisma.$transaction([
      prisma.member.update({
        where: { id: target.id },
        data: {
          pinHash: hashPin(temporaryPin),
          mustChangePin: true,
          tokenVersion: { increment: 1 },
          failedPinAttempts: 0,
          pinLockedUntil: null,
        },
      }),
      prisma.auditLog.create({
        data: {
          actorId: session.memberId,
          actorName: session.name,
          action: "RESET_PIN",
          entityType: "MEMBER",
          entityId: String(target.memberNo),
          details: `${session.name} (Admin) reset PIN and revoked prior sessions for Member #${target.memberNo} (${target.name})`,
        },
      }),
    ]);

    return NextResponse.json(
      {
        ok: true,
        memberNo: target.memberNo,
        name: target.name,
        temporaryPin,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/admin/members/[memberNo]/reset-pin error:", err);
    return NextResponse.json(
      { error: "পিন রিসেট করা যায়নি" },
      { status: 500 }
    );
  }
}
