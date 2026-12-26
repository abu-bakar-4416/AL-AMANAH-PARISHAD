import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { createNoticeSchema } from "@/lib/validation";

export async function GET() {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const notices = await prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { id: "desc" }],
    });
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("GET /api/notices error:", err);
    return NextResponse.json(
      { error: "নোটিশ লোড করা যায়নি" },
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
        { error: "নোটিশ প্রকাশ করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createNoticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "নোটিশের তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.create({
      data: parsed.data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "CREATE_NOTICE",
        entityType: "NOTICE",
        entityId: String(notice.id),
        details: notice.title,
      },
    });

    return NextResponse.json({ notice }, { status: 201 });
  } catch (err) {
    console.error("POST /api/notices error:", err);
    return NextResponse.json(
      { error: "নোটিশ প্রকাশ করা যায়নি" },
      { status: 500 }
    );
  }
}
