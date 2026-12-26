import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { gallerySchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const category = req.nextUrl.searchParams.get("category");
    const where =
      category &&
      ["BUSINESS", "SOCIAL", "HUMANITARIAN", "EVENT"].includes(category)
        ? { category }
        : undefined;

    const items = await prisma.galleryItem.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/gallery error:", err);
    return NextResponse.json(
      { error: "গ্যালারি লোড করা যায়নি" },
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
        { error: "ছবি যুক্ত করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = gallerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ছবির তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const item = await prisma.galleryItem.create({
      data: parsed.data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "CREATE_GALLERY_ITEM",
        entityType: "GALLERY",
        entityId: String(item.id),
        details: item.title,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/gallery error:", err);
    return NextResponse.json(
      { error: "ছবি সংরক্ষণ করা যায়নি" },
      { status: 500 }
    );
  }
}
