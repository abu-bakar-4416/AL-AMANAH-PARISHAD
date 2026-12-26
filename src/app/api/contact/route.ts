import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { contactMessageSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET() {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
    }

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ messages });
  } catch (err) {
    console.error("GET /api/contact error:", err);
    return NextResponse.json(
      { error: "বার্তা লোড করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`contact:${ip}`, 5, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `অনেকগুলো বার্তা পাঠানো হয়েছে। ${rate.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ফর্মের তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const created = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({ id: created.id, ok: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "বার্তা পাঠানো যায়নি" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
    }

    const body = (await req.json()) as { id?: number; status?: string };
    if (
      !body.id ||
      !body.status ||
      !["UNREAD", "READ", "REPLIED"].includes(body.status)
    ) {
      return NextResponse.json({ error: "তথ্য সঠিক নয়" }, { status: 400 });
    }

    const updated = await prisma.contactMessage.update({
      where: { id: body.id },
      data: { status: body.status },
    });

    return NextResponse.json({ message: updated });
  } catch (err) {
    console.error("PATCH /api/contact error:", err);
    return NextResponse.json(
      { error: "স্ট্যাটাস আপডেট করা যায়নি" },
      { status: 500 }
    );
  }
}
