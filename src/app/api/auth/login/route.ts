import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPin } from "@/lib/crypto";
import { setSessionCookie, SessionRole } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { toBnDigits } from "@/lib/bengali";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_PIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

async function handleFailedPinAttempt(member: {
  id: number;
  memberNo: number;
  name: string;
  failedPinAttempts: number;
  pinLockedUntil: Date | null;
}) {
  const now = new Date();
  const previousLockExpired =
    member.pinLockedUntil !== null && member.pinLockedUntil <= now;
  const baseAttempts = previousLockExpired ? 0 : member.failedPinAttempts;
  const nextAttempts = baseAttempts + 1;

  if (nextAttempts >= MAX_PIN_ATTEMPTS) {
    const lockedUntil = new Date(now.getTime() + LOCK_DURATION_MS);
    await prisma.$transaction([
      prisma.member.update({
        where: { id: member.id },
        data: {
          failedPinAttempts: MAX_PIN_ATTEMPTS,
          pinLockedUntil: lockedUntil,
        },
      }),
      prisma.auditLog.create({
        data: {
          actorId: member.id,
          actorName: member.name,
          action: "PIN_LOCKED",
          entityType: "AUTH",
          entityId: String(member.memberNo),
          details: "Locked for 15 minutes after 5 consecutive wrong PIN attempts",
        },
      }),
    ]);

    return NextResponse.json(
      {
        error:
          "পরপর ৫ বার ভুল পিন দেওয়ায় নিরাপত্তার স্বার্থে অ্যাকাউন্টটি ১৫ মিনিটের জন্য সাময়িকভাবে লক করা হয়েছে।",
      },
      { status: 429 }
    );
  }

  await prisma.member.update({
    where: { id: member.id },
    data: {
      failedPinAttempts: nextAttempts,
      pinLockedUntil: null,
    },
  });

  const remaining = MAX_PIN_ATTEMPTS - nextAttempts;
  return NextResponse.json(
    {
      error: `ভুল পিন কোড! আর ${toBnDigits(remaining)} বার ভুল হলে অ্যাকাউন্ট ১৫ মিনিটের জন্য লক হয়ে যাবে।`,
    },
    { status: 401 }
  );
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

    const floodRate = checkRateLimit(`login-ip:${ip}`, 30, 60_000);
    if (!floodRate.allowed) {
      return NextResponse.json(
        {
          error: `অনেকগুলো অনুরোধ পাঠানো হয়েছে। ${toBnDigits(floodRate.retryAfterSec)} সেকেন্ড পর আবার চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { mode, memberNo, pin } = parsed.data;
    const now = new Date();

    if (mode === "admin") {
      const adminMember = await prisma.member.findUnique({
        where: { memberNo: 0 },
      });

      if (!adminMember) {
        return NextResponse.json(
          { error: "অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি" },
          { status: 404 }
        );
      }

      if (adminMember.pinLockedUntil && adminMember.pinLockedUntil > now) {
        const minsLeft = Math.max(
          1,
          Math.ceil(
            (adminMember.pinLockedUntil.getTime() - now.getTime()) / 60_000
          )
        );
        return NextResponse.json(
          {
            error: `পরপর ৫ বার ভুল পিন দেওয়ায় অ্যাডমিন লগইন সাময়িকভাবে লক আছে। অনুগ্রহ করে ${toBnDigits(minsLeft)} মিনিট পর চেষ্টা করুন।`,
          },
          { status: 429 }
        );
      }

      const envPin = process.env.ADMIN_MASTER_PIN;
      const isValid =
        verifyPin(pin, adminMember.pinHash) ||
        (envPin ? pin === envPin : false);

      if (!isValid) {
        return handleFailedPinAttempt(adminMember);
      }

      if (
        adminMember.failedPinAttempts > 0 ||
        adminMember.pinLockedUntil !== null
      ) {
        await prisma.member.update({
          where: { id: adminMember.id },
          data: { failedPinAttempts: 0, pinLockedUntil: null },
        });
      }

      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";

      await setSessionCookie(
        {
          memberId: adminMember.id,
          memberNo: adminMember.memberNo,
          name: adminMember.name,
          role: "ADMIN",
          tokenVersion: adminMember.tokenVersion,
        },
        isHttps
      );

      return NextResponse.json({
        user: {
          memberId: adminMember.id,
          memberNo: adminMember.memberNo,
          name: adminMember.name,
          role: "ADMIN",
          mustChangePin: false,
        },
      });
    }

    if (!memberNo || memberNo < 1) {
      return NextResponse.json(
        { error: "সদস্য নং নির্বাচন বা প্রদান করুন" },
        { status: 400 }
      );
    }

    const member = await prisma.member.findUnique({
      where: { memberNo },
    });

    if (!member) {
      return NextResponse.json(
        { error: "এই সদস্য নং খুঁজে পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    if (member.pinLockedUntil && member.pinLockedUntil > now) {
      const minsLeft = Math.max(
        1,
        Math.ceil((member.pinLockedUntil.getTime() - now.getTime()) / 60_000)
      );
      return NextResponse.json(
        {
          error: `পরপর ৫ বার ভুল পিন দেওয়ায় আপনার অ্যাকাউন্ট সাময়িকভাবে লক আছে। অনুগ্রহ করে ${toBnDigits(minsLeft)} মিনিট পর আবার চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    // Strict verification: ONLY the member's own PIN works (admin override removed)
    const isMemberPinValid = verifyPin(pin, member.pinHash);
    if (!isMemberPinValid) {
      return handleFailedPinAttempt(member);
    }

    if (member.failedPinAttempts > 0 || member.pinLockedUntil !== null) {
      await prisma.member.update({
        where: { id: member.id },
        data: { failedPinAttempts: 0, pinLockedUntil: null },
      });
    }

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    const effectiveRole = member.role as SessionRole;

    await setSessionCookie(
      {
        memberId: member.id,
        memberNo: member.memberNo,
        name: member.name,
        role: effectiveRole,
        tokenVersion: member.tokenVersion,
      },
      isHttps
    );

    return NextResponse.json({
      user: {
        memberId: member.id,
        memberNo: member.memberNo,
        name: member.name,
        role: effectiveRole,
        mustChangePin: member.mustChangePin,
      },
    });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "লগইন প্রক্রিয়ায় ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
