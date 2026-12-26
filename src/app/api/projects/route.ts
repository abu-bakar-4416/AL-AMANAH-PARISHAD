import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";
import { sanitizeProjectForViewer } from "@/lib/privacy";

export async function GET(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    const category = req.nextUrl.searchParams.get("category");
    const where =
      category && ["BUSINESS", "SOCIAL", "HUMANITARIAN"].includes(category)
        ? { category }
        : undefined;

    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    });

    const isLoggedIn = Boolean(session);
    return NextResponse.json({
      projects: projects.map((p) => sanitizeProjectForViewer(p, isLoggedIn)),
    });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "প্রজেক্ট লোড করা যায়নি" },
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
        { error: "প্রজেক্ট যোগ করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "প্রজেক্টের তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { updates, ...rest } = parsed.data;
    const count = await prisma.project.count();

    const created = await prisma.project.create({
      data: {
        ...rest,
        imageUrl: rest.imageUrl || null,
        updatesJson: JSON.stringify(updates || []),
        sortOrder: count + 1,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "CREATE_PROJECT",
        entityType: "PROJECT",
        entityId: String(created.id),
        details: created.title,
      },
    });

    return NextResponse.json(
      {
        project: {
          ...created,
          updates: updates || [],
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return NextResponse.json(
      { error: "প্রজেক্ট সংরক্ষণ করা যায়নি" },
      { status: 500 }
    );
  }
}
