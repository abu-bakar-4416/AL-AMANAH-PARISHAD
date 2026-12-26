import { NextResponse } from "next/server";
import { getRawSession } from "@/lib/auth";
import { getMemberFullProfile } from "@/lib/queries";

export async function GET() {
  const session = await getRawSession();
  if (!session) {
    return NextResponse.json({ user: null, profile: null });
  }

  const profile =
    !session.mustChangePin && session.memberNo > 0
      ? await getMemberFullProfile(session.memberId)
      : null;

  return NextResponse.json({
    user: {
      memberId: session.memberId,
      memberNo: session.memberNo,
      name: session.name,
      role: session.role,
      mustChangePin: session.mustChangePin,
    },
    profile,
  });
}
