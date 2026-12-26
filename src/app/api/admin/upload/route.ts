import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { checkPinChangeGate, getSession, isAdminRole } from "@/lib/auth";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const session = await getSession();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: "ছবি আপলোড করতে অ্যাডমিন অনুমতি প্রয়োজন" },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে একটি ছবি সিলেক্ট করুন" },
        { status: 400 }
      );
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "শুধুমাত্র PNG, JPG বা WebP ছবি আপলোড করা যাবে" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "ছবির সাইজ ৩ মেগাবাইটের কম হতে হবে" },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `img-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
    await fs.writeFile(path.join(uploadsDir, filename), bytes);

    return NextResponse.json(
      { url: `/api/uploads/${filename}` },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json(
      { error: "ছবি আপলোড করা যায়নি" },
      { status: 500 }
    );
  }
}
