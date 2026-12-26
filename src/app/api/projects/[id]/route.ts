import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
    }

    const { id: rawId } = await context.params;
    const id = Number.parseInt(rawId, 10);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: "অবৈধ প্রজেক্ট আইডি" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = projectSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const { updates, ...rest } = parsed.data;
    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...rest,
        ...(updates !== undefined
          ? { updatesJson: JSON.stringify(updates) }
          : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "UPDATE_PROJECT",
        entityType: "PROJECT",
        entityId: String(id),
        details: updated.title,
      },
    });

    return NextResponse.json({
      project: {
        ...updated,
        updates: JSON.parse(updated.updatesJson || "[]"),
      },
    });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "প্রজেক্ট আপডেট করা যায়নি" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
    }

    const { id: rawId } = await context.params;
    const id = Number.parseInt(rawId, 10);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: "অবৈধ প্রজেক্ট আইডি" }, { status: 400 });
    }

    await prisma.project.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: session.memberId,
        actorName: session.name,
        action: "DELETE_PROJECT",
        entityType: "PROJECT",
        entityId: String(id),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "প্রজেক্ট মুছে ফেলা যায়নি" },
      { status: 500 }
    );
  }
}
