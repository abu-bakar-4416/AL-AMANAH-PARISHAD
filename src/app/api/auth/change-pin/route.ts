import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getRawSession, SessionRole, setSessionCookie } from "@/lib/auth";
import { hashPin, verifyPin } from "@/lib/crypto";
import { changePinSchema } from "@/lib/validation";
import { validateStrongPin } from "@/lib/pin-policy";
import { toBnDigits } from "@/lib/bengali";

const MAX_PIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const rawSession = await getRawSession();
    if (!rawSession) {
      return NextResponse.json(
        { error: "পিন পরিবর্তন করতে প্রথমে লগইন করুন" },
        { status: 401 }
      );
    }

    if (rawSession.memberNo <= 0) {
      return NextResponse.json(
        { error: "অ্যাডমিন পিন এখান থেকে পরিবর্তন করা যাবে না" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = changePinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "পিনের তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { currentPin, newPin, confirmPin } = parsed.data;
    if (newPin !== confirmPin) {
      return NextResponse.json(
        { error: "নতুন পিন ও নিশ্চিতকরণ পিন একরকম নয়" },
        { status: 400 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { id: rawSession.memberId },
    });
    if (!member) {
      return NextResponse.json({ error: "সদস্য পাওয়া যায়নি" }, { status: 404 });
    }

    const now = new Date();
    if (member.pinLockedUntil && member.pinLockedUntil > now) {
      const minsLeft = Math.max(
        1,
        Math.ceil((member.pinLockedUntil.getTime() - now.getTime()) / 60_000)
      );
      return NextResponse.json(
        {
          error: `অ্যাকাউন্ট সাময়িকভাবে লক আছে। ${toBnDigits(minsLeft)} মিনিট পর চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    if (!verifyPin(currentPin, member.pinHash)) {
      const prevExpired =
        member.pinLockedUntil !== null && member.pinLockedUntil <= now;
      const nextAttempts = (prevExpired ? 0 : member.failedPinAttempts) + 1;
      if (nextAttempts >= MAX_PIN_ATTEMPTS) {
        await prisma.$transaction([
          prisma.member.update({
            where: { id: member.id },
            data: {
              failedPinAttempts: MAX_PIN_ATTEMPTS,
              pinLockedUntil: new Date(now.getTime() + LOCK_DURATION_MS),
            },
          }),
          prisma.auditLog.create({
            data: {
              actorId: member.id,
              actorName: member.name,
              action: "PIN_LOCKED",
              entityType: "AUTH",
              entityId: String(member.memberNo),
              details: "Locked during change-pin after 5 invalid current PIN attempts",
            },
          }),
        ]);
        return NextResponse.json(
          {
            error:
              "পরপর ৫ বার ভুল বর্তমান পিন দেওয়ায় অ্যাকাউন্টটি ১৫ মিনিটের জন্য লক করা হয়েছে।",
          },
          { status: 429 }
        );
      }

      await prisma.member.update({
        where: { id: member.id },
        data: { failedPinAttempts: nextAttempts, pinLockedUntil: null },
      });
      return NextResponse.json(
        {
          error: `বর্তমান/অস্থায়ী পিন সঠিক নয়! আর ${toBnDigits(MAX_PIN_ATTEMPTS - nextAttempts)} বার ভুল হলে লক হয়ে যাবে।`,
        },
        { status: 401 }
      );
    }

    const strength = validateStrongPin(newPin, {
      memberNo: member.memberNo,
      phone: member.phone,
      pinHash: member.pinHash,
    });
    if (!strength.valid) {
      return NextResponse.json({ error: strength.error }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.member.update({
        where: { id: member.id },
        data: {
          pinHash: hashPin(strength.pin),
          mustChangePin: false,
          tokenVersion: { increment: 1 },
          failedPinAttempts: 0,
          pinLockedUntil: null,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: member.id,
          actorName: member.name,
          action: "CHANGE_PIN",
          entityType: "MEMBER",
          entityId: String(member.memberNo),
          details: `Member #${member.memberNo} changed personal PIN and rotated session token`,
        },
      });

      return next;
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    await setSessionCookie(
      {
        memberId: updated.id,
        memberNo: updated.memberNo,
        name: updated.name,
        role: updated.role as SessionRole,
        tokenVersion: updated.tokenVersion,
      },
      isHttps
    );

    return NextResponse.json(
      {
        ok: true,
        user: {
          memberId: updated.id,
          memberNo: updated.memberNo,
          name: updated.name,
          role: updated.role,
          mustChangePin: false,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/auth/change-pin error:", err);
    return NextResponse.json(
      { error: "পিন পরিবর্তন করা যায়নি" },
      { status: 500 }
    );
  }
}
