import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./db";

export type SessionRole = "MEMBER" | "ADMIN" | "SHURA" | "WELFARE";

export interface SessionPayload {
  memberId: number;
  memberNo: number;
  name: string;
  role: SessionRole;
  tokenVersion: number;
  exp: number;
}

export interface ActiveSession extends SessionPayload {
  mustChangePin: boolean;
}

const COOKIE_NAME = "amanah_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "al-amanah-dev-session-secret-change-in-production-2026"
  );
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (typeof parsed.tokenVersion !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getRawSession(): Promise<ActiveSession | null> {
  let token: string | undefined;
  try {
    const cookieStore = await cookies();
    token = cookieStore.get(COOKIE_NAME)?.value;
  } catch {
    return null;
  }
  if (!token) return null;

  const parsed = verifySessionToken(token);
  if (!parsed) return null;

  const member = await prisma.member.findUnique({
    where: { id: parsed.memberId },
    select: {
      id: true,
      memberNo: true,
      name: true,
      role: true,
      tokenVersion: true,
      mustChangePin: true,
    },
  });

  if (!member || member.tokenVersion !== parsed.tokenVersion) {
    return null;
  }

  return {
    ...parsed,
    memberNo: member.memberNo,
    name: member.name,
    role: member.role as SessionRole,
    mustChangePin: member.mustChangePin,
  };
}

export async function getSession(): Promise<ActiveSession | null> {
  const raw = await getRawSession();
  if (!raw || raw.mustChangePin) return null;
  return raw;
}

export async function checkPinChangeGate(): Promise<NextResponse | null> {
  const raw = await getRawSession();
  if (raw && raw.mustChangePin) {
    return NextResponse.json(
      {
        error:
          "নিরাপত্তার স্বার্থে প্রথমে আপনার নতুন পিন সেট করুন। পিন পরিবর্তন না করা পর্যন্ত অন্য কোনো API বা পেজ ব্যবহার করা যাবে না।",
        code: "PIN_CHANGE_REQUIRED",
      },
      { status: 403 }
    );
  }
  return null;
}

export async function setSessionCookie(
  payload: Omit<SessionPayload, "exp">,
  isHttps = false
): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionToken(payload);
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN";
}
