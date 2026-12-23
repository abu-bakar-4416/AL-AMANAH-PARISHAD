import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPin } from "@/lib/crypto";
import { setSessionCookie, SessionRole } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { checkRateLimit, clearRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { mode, memberNo, pin } = parsed.data;
    const rateKey = `login:${ip}:${mode}:${memberNo ?? "admin"}`;
    const rate = checkRateLimit(rateKey, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `অনেকবার ভুল চেষ্টা হয়েছে। ${rate.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    if (mode === "admin") {
      const adminMember = await prisma.member.findUnique({
        where: { memberNo: 0 },
      });
      const envPin = process.env.ADMIN_MASTER_PIN;
      const isValid =
        (adminMember && verifyPin(pin, adminMember.pinHash)) ||
        (envPin ? pin === envPin : false);

      if (!isValid || !adminMember) {
        return NextResponse.json(
          { error: "ভুল অ্যাডমিন পিন! সঠিক মাস্টার পিন দিন।" },
          { status: 401 }
        );
      }

      const isHttps =
        req.headers.get("x-forwarded-proto") === "https" ||
        req.nextUrl.protocol === "https:";

      clearRateLimit(rateKey);
      await setSessionCookie(
        {
          memberId: adminMember.id,
          memberNo: adminMember.memberNo,
          name: adminMember.name,
          role: "ADMIN",
        },
        isHttps
      );

      return NextResponse.json({
        user: {
          memberId: adminMember.id,
          memberNo: adminMember.memberNo,
          name: adminMember.name,
          role: "ADMIN",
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

    // Allow either member's own PIN or Admin master PIN
    const adminMember = await prisma.member.findUnique({
      where: { memberNo: 0 },
    });
    const isMemberPinValid = verifyPin(pin, member.pinHash);
    const isAdminOverride =
      (adminMember && verifyPin(pin, adminMember.pinHash)) ||
      (process.env.ADMIN_MASTER_PIN
        ? pin === process.env.ADMIN_MASTER_PIN
        : false);

    if (!isMemberPinValid && !isAdminOverride) {
      return NextResponse.json(
        { error: "ভুল পিন কোড! সঠিক পিন দিন।" },
        { status: 401 }
      );
    }

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    clearRateLimit(rateKey);
    const effectiveRole: SessionRole = isAdminOverride
      ? "ADMIN"
      : (member.role as SessionRole);

    await setSessionCookie(
      {
        memberId: member.id,
        memberNo: member.memberNo,
        name: member.name,
        role: effectiveRole,
      },
      isHttps
    );

    return NextResponse.json({
      user: {
        memberId: member.id,
        memberNo: member.memberNo,
        name: member.name,
        role: effectiveRole,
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
