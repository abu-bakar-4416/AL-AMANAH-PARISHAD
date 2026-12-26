import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/cms";
import { siteSettingsUpdateSchema } from "@/lib/validation";

export async function GET() {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("GET /api/settings error:", err);
    return NextResponse.json(
      { error: "সেটিংস লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "সাইট কনটেন্ট আপডেট করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = siteSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const allowedKeys = new Set(Object.keys(DEFAULT_SITE_SETTINGS));
    const entries = Object.entries(parsed.data.settings).filter(([k]) =>
      allowedKeys.has(k)
    );

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value: value.trim() },
          create: {
            key,
            label: DEFAULT_SITE_SETTINGS[key].label,
            value: value.trim(),
          },
        })
      )
    );

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "UPDATE_SITE_SETTINGS",
        entityType: "SETTINGS",
        entityId: "SITE",
        details: `Updated keys: ${entries.map(([k]) => k).join(", ")}`,
      },
    });

    const updated = await getSiteSettings();
    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("PUT /api/settings error:", err);
    return NextResponse.json(
      { error: "সেটিংস সংরক্ষণ করা যায়নি" },
      { status: 500 }
    );
  }
}
