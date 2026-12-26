import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hashPin } from "../src/lib/crypto";
import { generateTemporaryPin } from "../src/lib/pin-policy";

const prisma = new PrismaClient();

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const confirmed = args.has("--confirm-rotate");
  const forceReRotate = args.has("--force-rerotate");

  if (!confirmed) {
    console.error(
      "ব্লক করা হয়েছে: পিন রোটেশন একটি সংবেদনশীল ধাপ। চালাতে চাইলে --confirm-rotate ফ্ল্যাগ দিন।"
    );
    process.exit(1);
  }

  const exportDir = path.join(process.cwd(), "private-exports");
  fs.mkdirSync(exportDir, { recursive: true, mode: 0o700 });

  const existingExports = fs
    .readdirSync(exportDir)
    .filter((f) => f.startsWith("member-temp-pins-") && f.endsWith(".csv"));

  const previousAudit = await prisma.auditLog.findFirst({
    where: { action: "BULK_ROTATE_TEMP_PINS" },
    orderBy: { id: "desc" },
  });

  if ((existingExports.length > 0 || previousAudit) && !forceReRotate) {
    console.error(
      `সুরক্ষা লক: পিন রোটেশন ইতোমধ্যে সম্পন্ন হয়েছে (পূর্বের ফাইল: ${
        existingExports[existingExports.length - 1] || "AuditLog রেকর্ড আছে"
      })। ভুলবশত পুনরায় চালানো আটকাতে স্ক্রিপ্ট বন্ধ করা হলো। সত্যিই নতুন করে রোটেশন করতে চাইলে --confirm-rotate --force-rerotate দিন (আগের ফাইল অক্ষত থাকবে)।`
    );
    process.exit(1);
  }

  const members = await prisma.member.findMany({
    where: { memberNo: { gt: 0 } },
    orderBy: { memberNo: "asc" },
    select: {
      id: true,
      memberNo: true,
      name: true,
      district: true,
      phone: true,
    },
  });

  if (members.length === 0) {
    console.error("কোনো সদস্য পাওয়া যায়নি।");
    process.exit(1);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `member-temp-pins-${stamp}.csv`;
  const outPath = path.join(exportDir, filename);

  const generated = members.map((m) => {
    const tempPin = generateTemporaryPin({
      memberNo: m.memberNo,
      phone: m.phone,
    });
    return {
      ...m,
      tempPin,
      pinHash: hashPin(tempPin),
    };
  });

  const csvLines = [
    "\uFEFFসদস্য নং,নাম,জেলা,মোবাইল,অস্থায়ী পিন",
    ...generated.map((row) =>
      [
        row.memberNo,
        escapeCsvCell(row.name),
        escapeCsvCell(row.district),
        escapeCsvCell(row.phone || "নেই"),
        escapeCsvCell(row.tempPin),
      ].join(",")
    ),
  ];

  await prisma.$transaction(async (tx) => {
    for (const row of generated) {
      await tx.member.update({
        where: { id: row.id },
        data: {
          pinHash: row.pinHash,
          mustChangePin: true,
          tokenVersion: { increment: 1 },
          failedPinAttempts: 0,
          pinLockedUntil: null,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: null,
        actorName: "LOCAL_ROTATION_SCRIPT",
        action: "BULK_ROTATE_TEMP_PINS",
        entityType: "MEMBER",
        entityId: "ALL_MEMBERS",
        details: `Rotated individual 8-digit temporary PINs for ${generated.length} members; excluded admin #0; prior member sessions invalidated; exported locally to ${filename} (no PIN logged).`,
      },
    });

    // Exclusive create ('wx'): fails if file somehow already exists, preserving prior CSVs
    fs.writeFileSync(outPath, csvLines.join("\n") + "\n", {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
    fs.chmodSync(outPath, 0o600);
  });

  // Never print any PIN values to stdout
  console.log(
    `ROTATION_SUCCESS: ${generated.length} members updated (Admin #0 excluded). Local export saved cleanly to private-exports/${filename}`
  );
}

main()
  .catch((err) => {
    console.error("Rotation failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
