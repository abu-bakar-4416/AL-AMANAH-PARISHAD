import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";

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
      return NextResponse.json({ error: "অবৈধ নোটিশ আইডি" }, { status: 400 });
    }

    await prisma.notice.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/notices/[id] error:", err);
    return NextResponse.json(
      { error: "নোটিশ মুছে ফেলা যায়নি" },
      { status: 500 }
    );
  }
}
