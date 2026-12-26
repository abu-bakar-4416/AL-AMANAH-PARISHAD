import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { checkPinChangeGate } from "@/lib/auth";

const EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

const SAFE_FILENAME_RE = /^img-[a-zA-Z0-9-]+\.(png|jpg|webp)$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const blocked = await checkPinChangeGate();
    if (blocked) return blocked;

    const { filename } = await context.params;
    if (!SAFE_FILENAME_RE.test(filename)) {
      return NextResponse.json({ error: "অবৈধ ফাইল নাম" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", "uploads", filename);
    const bytes = await fs.readFile(filePath);
    const ext = path.extname(filename).toLowerCase();
    const contentType = EXT_TO_MIME[ext] || "application/octet-stream";

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "ছবি পাওয়া যায়নি" }, { status: 404 });
  }
}
