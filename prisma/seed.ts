import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { ensureCmsDefaults } from "../src/lib/cms";
import { hashPin } from "../src/lib/crypto";
import { generateTemporaryPin } from "../src/lib/pin-policy";
import { SHARE_UNIT_AMOUNT, WELFARE_MONTHLY_AMOUNT } from "../src/lib/domain";

const prisma = new PrismaClient();

interface SeedMemberInput {
  memberNo: number;
  name: string;
  district: string;
  phone: string | null;
  shares: number;
  paidMonths: number[];
  legacyPeriodNote: string;
}

const FOUNDER_MEMBER_NOS = new Set([
  1, 4, 5, 8, 9, 11, 16, 17, 19, 20, 25, 33, 35, 36, 37, 54, 59, 63, 65, 71,
  77, 78, 90,
]);

async function main() {
  const existingMembers = await prisma.member.count({
    where: { memberNo: { gt: 0 } },
  });
  if (existingMembers > 0) {
    console.log(
      `Database already seeded (${existingMembers} members). Skipping destructive reseed.`
    );
    return;
  }

  const adminPin = process.env.ADMIN_MASTER_PIN || "202690";
  await prisma.member.upsert({
    where: { memberNo: 0 },
    update: {},
    create: {
      memberNo: 0,
      name: "ক্যাশিয়ার / পরিচালক (অ্যাডমিন)",
      district: "ঢাকা",
      phone: "01317863293",
      shares: 1,
      pinHash: hashPin(adminPin),
      mustChangePin: false,
      role: "ADMIN",
      isFounder: false,
      legacyPeriodNote: "অফিশিয়াল অ্যাডমিন অ্যাকাউন্ট",
    },
  });

  const seedJsonPath = path.join(process.cwd(), "prisma", "seed-members.json");
  const membersData = JSON.parse(
    fs.readFileSync(seedJsonPath, "utf8")
  ) as SeedMemberInput[];

  const seedExportRows: string[] = [
    "\uFEFFসদস্য নং,নাম,জেলা,মোবাইল,অস্থায়ী পিন",
  ];

  for (const m of membersData) {
    const temporaryPin = generateTemporaryPin({
      memberNo: m.memberNo,
      phone: m.phone,
    });
    const createdMember = await prisma.member.create({
      data: {
        memberNo: m.memberNo,
        name: m.name,
        district: m.district,
        phone: m.phone,
        shares: m.shares,
        pinHash: hashPin(temporaryPin),
        mustChangePin: true,
        tokenVersion: 1,
        role: "MEMBER",
        isFounder: FOUNDER_MEMBER_NOS.has(m.memberNo),
        legacyPeriodNote: m.legacyPeriodNote,
        joinedYear: 2026,
      },
    });
    seedExportRows.push(
      [
        m.memberNo,
        `"${m.name.replace(/"/g, '""')}"`,
        `"${m.district.replace(/"/g, '""')}"`,
        `"${(m.phone || "").replace(/"/g, '""')}"`,
        temporaryPin,
      ].join(",")
    );

    const paidSet = new Set(m.paidMonths);
    const contributionRows = Array.from({ length: 12 }, (_, idx) => {
      const month = idx + 1;
      const isPaid = paidSet.has(month);
      return {
        memberId: createdMember.id,
        year: 2026,
        month,
        shareCount: m.shares,
        shareAmount: m.shares * SHARE_UNIT_AMOUNT,
        welfareAmount: WELFARE_MONTHLY_AMOUNT,
        status: isPaid ? "PAID" : "UNPAID",
        paidAt: isPaid ? new Date(2026, month - 1, 10) : null,
      };
    });

    await prisma.monthlyContribution.createMany({
      data: contributionRows,
    });
  }

  const exportDir = path.join(process.cwd(), "private-exports");
  fs.mkdirSync(exportDir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const seedCsvPath = path.join(exportDir, `seed-temp-pins-${stamp}.csv`);
  fs.writeFileSync(seedCsvPath, seedExportRows.join("\n") + "\n", {
    encoding: "utf8",
    flag: "wx",
    mode: 0o600,
  });
  fs.chmodSync(seedCsvPath, 0o600);
  console.log(
    `Fresh seed temporary PINs exported safely to private-exports/seed-temp-pins-${stamp}.csv`
  );

  // Seed Audit Vouchers (20 Nov 2026 Verified Summary)
  await prisma.voucher.createMany({
    data: [
      {
        voucherNo: "INC-2026-001",
        fundType: "GENERAL",
        direction: "INCOME",
        bookRange: "বই ১–২ • রিসিট ১–৯১",
        category: "ভর্তি ফি",
        description: "নতুন সদস্য ভর্তি ফি আদায় (বই ১–২)",
        amount: 18000,
        entryDate: new Date("2026-03-15"),
      },
      {
        voucherNo: "INC-2026-002",
        fundType: "GENERAL",
        direction: "INCOME",
        bookRange: "বই ৩–৮ • রিসিট ১০১–৪০০",
        category: "সঞ্চয় ও কল্যাণ",
        description: "সদস্যদের মাসিক শেয়ার সঞ্চয় ও কল্যাণ ফান্ড আদায়",
        amount: 547640,
        entryDate: new Date("2026-09-30"),
      },
      {
        voucherNo: "INC-2026-003",
        fundType: "GENERAL",
        direction: "INCOME",
        bookRange: "বই ৯ • রিসিট ৪০১–৪৫০",
        category: "সঞ্চয় ও কল্যাণ",
        description: "সদস্যদের মাসিক শেয়ার সঞ্চয় ও কল্যাণ ফান্ড আদায় (বই ৯)",
        amount: 111100,
        entryDate: new Date("2026-11-20"),
      },
      {
        voucherNo: "VCH-2026-001",
        fundType: "MORABAHA",
        direction: "EXPENSE",
        bookRange: "অডিট খাত",
        category: "ব্যবসায়ী খরচ",
        description: "মোরাবাহা হালাল ব্যবসা ও মূলধনী বিনিয়োগ",
        amount: 487625,
        entryDate: new Date("2026-11-18"),
      },
      {
        voucherNo: "VCH-2026-002",
        fundType: "QARD",
        direction: "EXPENSE",
        bookRange: "কর্জে হাসানাহ খাত",
        category: "কর্জে হাসানাহ",
        description: "সদস্যদের জরুরি প্রয়োজনে সুদমুক্ত কর্জে হাসানাহ প্রদান",
        amount: 26840,
        entryDate: new Date("2026-11-18"),
      },
      {
        voucherNo: "VCH-2026-003",
        fundType: "WELFARE",
        direction: "EXPENSE",
        bookRange: "কল্যাণ উপকমিটি",
        category: "কল্যাণ খরচ",
        description: "শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণে মানবিক সহায়তা",
        amount: 5000,
        entryDate: new Date("2026-11-18"),
      },
      {
        voucherNo: "VCH-2026-004",
        fundType: "OPERATIONAL",
        direction: "EXPENSE",
        bookRange: "দাপ্তরিক খাত",
        category: "আনুষঙ্গিক",
        description: "প্রাতিষ্ঠানিক ও দাপ্তরিক আনুষঙ্গিক ব্যয়",
        amount: 3850,
        entryDate: new Date("2026-11-18"),
      },
    ],
  });

  // Seed Projects
  await prisma.project.createMany({
    data: [
      {
        title: "মোরাবাহা ব্যবসা প্রজেক্ট",
        category: "BUSINESS",
        status: "চলমান",
        progress: 72,
        budgetLabel: "বিনিয়োগ ৳ ৪,৮৭,৬২৫",
        investedAmount: 487625,
        icon: "sprout",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        shortDesc:
          "শরীয়াহসম্মত পণ্য ক্রয়-বিক্রয়। বাকিতে বিক্রির পরিশোধের সর্বোচ্চ মেয়াদ ডিসেম্বর ২০২৭; স্থায়ী সম্পত্তি ব্যবসা আপাতত স্থগিত।",
        fullDesc:
          "২০ নভেম্বর ২০২৬ সভার সিদ্ধান্ত ৯ অনুযায়ী বর্তমান মোরাবাহা ব্যবসা চলমান রয়েছে এবং এ পর্যন্ত ৪,৮৭,৬২৫/- টাকা বিনিয়োগ করা হয়েছে। বাকিতে পণ্য বিক্রয়ের পরিশোধের সর্বোচ্চ মেয়াদ ডিসেম্বর ২০২৭। জমি ইত্যাদি স্থায়ী সম্পত্তির ব্যবসা আপাতত স্থগিত; ভবিষ্যৎ পরিবর্তন রমজানের পর বাৎসরিক সাধারণ সভায় সদস্যদের পরামর্শে নির্ধারিত হবে।",
        sortOrder: 1,
      },
      {
        title: "কর্জে হাসানাহ তহবিল",
        category: "HUMANITARIAN",
        status: "চলমান",
        progress: 85,
        budgetLabel: "প্রদানকৃত ৳ ২৬,৮৪০",
        investedAmount: 26840,
        icon: "heart-handshake",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        shortDesc:
          "সদস্যদের আপদকালীন প্রয়োজনে সুদমুক্ত মানবিক ঋণ সহায়তা কার্যক্রম।",
        fullDesc:
          "সংগঠনের অডিট রিপোর্ট অনুযায়ী এ পর্যন্ত ২৬,৮৪০/- টাকা কর্জে হাসানাহ হিসেবে সদস্যদের প্রয়োজনে প্রদান করা হয়েছে। সম্পূর্ণ সুদমুক্ত ও ভ্রাতৃত্বের আদর্শে এ তহবিল পরিচালিত হয়।",
        sortOrder: 2,
      },
      {
        title: "কল্যাণ ফান্ড (পৃথক উপকমিটি)",
        category: "SOCIAL",
        status: "চলমান",
        progress: 90,
        budgetLabel: "ব্যয় ৳ ৫,০০০ (শিক্ষা/চিকিৎসা)",
        investedAmount: 5000,
        icon: "heart-pulse",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        shortDesc:
          "ব্যবসায় ব্যবহার নিষিদ্ধ; শুধু শিক্ষা, চিকিৎসা ও মানুষকে স্বাবলম্বী করতে উপকমিটির মাধ্যমে ব্যয়।",
        fullDesc:
          "সিদ্ধান্ত ৩ অনুযায়ী কল্যাণ ফান্ডের অর্থ ব্যবসায় ব্যবহার সম্পূর্ণ নিষিদ্ধ। প্রধান মাওলানা মিসবাহুল ইসলাম (০১৮২০৪৩৩৪২২) ও সহকারী মাওলানা কায়কোবাদ (০১৭৯৭১১৭৮৫৯)-এর তত্ত্বাবধানে শুধু শিক্ষা, চিকিৎসা ও স্বাবলম্বীকরণ খাতে ব্যয় হচ্ছে (এ পর্যন্ত ব্যয় ৫,০০০/-)।",
        sortOrder: 3,
      },
    ],
  });
  await ensureCmsDefaults();

  // Seed Notices
  await prisma.notice.createMany({
    data: [
      {
        category: "জরুরি",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        title:
          "১৫ ডিসেম্বরের মধ্যে ৮ মাস পূর্ণ করলে ২০২৬ সালের লভ্যাংশ পাওয়ার সুযোগ",
        body: "২০ নভেম্বর ২০২৬ শূরা মিটিংয়ের সিদ্ধান্ত ২ অনুযায়ী, ১–৭ মাস সঞ্চয়কারী ৩১ জন সদস্য আগামী ১৫ ডিসেম্বর ২০২৬-এর মধ্যে ৮ মাস পূর্ণ করলে এ বছরের লভ্যাংশ পাবেন। ২০২৬-এর পূর্ণ ১২ মাস পরিশোধের পরই ২০২৭-এর সঞ্চয় নেওয়া হবে।",
        isPinned: true,
      },
      {
        category: "সভা",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        title: "কমিটি পুনর্গঠন ও রমজানের পর বাৎসরিক সাধারণ সভা",
        body: "সর্বসম্মতিক্রমে সভাপতি পদে জনাব মোহাম্মদ হাফেজ আবদুল্লাহ এবং নির্বাচন তদারক পদে মাওলানা আশরাফুল ইসলাম দায়িত্ব গ্রহণ করেছেন। এছাড়া ব্যবসা সংক্রান্ত পরামর্শের জন্য রমজানের পর এক মাসের মধ্যে বাৎসরিক সাধারণ সভা অনুষ্ঠিত হবে।",
        isPinned: false,
      },
      {
        category: "সাধারণ",
        publishedDateLabel: "২০ নভেম্বর, ২০২৬",
        title: "ত্রৈমাসিক সঞ্চয় লটারি পুরস্কার (মোট ৫০০ টাকা)",
        body: "নিয়মিত সঞ্চয়কারীদের উৎসাহিত করতে প্রতি ৩ মাস অন্তর (বছরে তিনবার) ভার্চুয়াল সভায় লটারির মাধ্যমে সর্বোচ্চ ৫ জনের মধ্যে মোট ৫০০ টাকা পুরস্কার লভ্যাংশ থেকে দেওয়া হবে।",
        isPinned: false,
      },
      {
        category: "সভা",
        publishedDateLabel: "০২ ডিসেম্বর, ২০২৬",
        title: "মজলিসে শূরা ও নতুন সদস্য ভর্তির নিয়ম ২০২৭",
        body: "প্রতি ইংরেজি মাসের প্রথম শুক্রবার এশার পর শূরা সভা অনুষ্ঠিত হয়। ২০২৭ সালে নতুন সদস্য ভর্তি করা যাবে, তবে আগে ২০২৬ সালের পূর্ণ সঞ্চয় পরিশোধ করতে হবে।",
        isPinned: false,
      },
    ],
  });

  // Seed Committee Members (Core 6 + Shura 10 + Welfare 2)
  await prisma.committeeMember.createMany({
    data: [
      {
        name: "জনাব মোহাম্মদ হাফেজ আবদুল্লাহ",
        role: "সভাপতি (২০ নভে. পুনর্গঠিত)",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "জামালপুর / ঢাকা",
        phone: "01710731659",
        sortOrder: 1,
      },
      {
        name: "মাওলানা উমরে আউয়াল আকন্দ",
        role: "সহ-সভাপতি ও শূরা সদস্য",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "শেরপুর / ঢাকা",
        phone: "01313652736",
        sortOrder: 2,
      },
      {
        name: "মাওলানা মেহেদী হাসান জীম",
        role: "সেক্রেটারি ও শূরা সদস্য",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "ঢাকা",
        phone: "01766505291",
        sortOrder: 3,
      },
      {
        name: "মাওলানা আবু বকর সিদ্দীক",
        role: "সহকারী সেক্রেটারি ও শূরা সদস্য",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "মাদারীপুর",
        phone: "01976164416",
        sortOrder: 4,
      },
      {
        name: "মাওলানা মোস্তাকিম বিল্লাহ",
        role: "ক্যাশিয়ার (হিসাব ও যোগাযোগ)",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "বি-বাড়ীয়া",
        phone: "01317863293",
        sortOrder: 5,
      },
      {
        name: "মাওলানা আশরাফুল ইসলাম",
        role: "নির্বাচন তদারক (২০ নভে. পুনর্গঠিত)",
        committeeType: "CORE",
        tag: "কার্যনির্বাহী পর্ষদ",
        district: "ময়মনসিংহ",
        phone: "01603791971",
        sortOrder: 6,
      },
      // Shura 10
      {
        name: "মাওলানা আশরাফুল ইসলাম",
        role: "শূরা সদস্য ও নির্বাচন তদারক",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "ময়মনসিংহ",
        phone: "01603791971",
        sortOrder: 1,
      },
      {
        name: "মাওলানা উমরে আউয়াল আকন্দ",
        role: "শূরা সদস্য ও সহ-সভাপতি",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "শেরপুর",
        phone: "01313652736",
        sortOrder: 2,
      },
      {
        name: "মাওলানা মেহেদী হাসান জীম",
        role: "শূরা সদস্য ও সেক্রেটারি",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "ঢাকা",
        phone: "01766505291",
        sortOrder: 3,
      },
      {
        name: "মাওলানা মোস্তাকিম বিল্লাহ",
        role: "শূরা সদস্য ও ক্যাশিয়ার",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "বি-বাড়ীয়া",
        phone: "01317863293",
        sortOrder: 4,
      },
      {
        name: "মাওলানা আবু বকর সিদ্দীক",
        role: "শূরা সদস্য ও সহকারী সেক্রেটারি",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "মাদারীপুর",
        phone: "01976164416",
        sortOrder: 5,
      },
      {
        name: "হাফেজ আব্দুল্লাহ",
        role: "শূরা সদস্য ও সভাপতি",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "জামালপুর",
        phone: "01710731659",
        sortOrder: 6,
      },
      {
        name: "মাওলানা কায়কোবাদ",
        role: "শূরা সদস্য ও কল্যাণ সহকারী",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "নেত্রকোনা",
        phone: "01797117859",
        sortOrder: 7,
      },
      {
        name: "মাওলানা মিসবাহুল ইসলাম",
        role: "শূরা সদস্য ও কল্যাণ প্রধান",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "টাঙ্গাইল",
        phone: "01820433422",
        sortOrder: 8,
      },
      {
        name: "মাওলানা সোহেল আহমদ",
        role: "মজলিসে শূরা সদস্য",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "জামালপুর",
        phone: "0177578125",
        sortOrder: 9,
      },
      {
        name: "মাওলানা যায়েদ আহমদ",
        role: "মজলিসে শূরা সদস্য",
        committeeType: "SHURA",
        tag: "২০ নভে. উপস্থিত শূরা",
        district: "কিশোরগঞ্জ",
        phone: "01727501210",
        sortOrder: 10,
      },
      // Welfare Subcommittee
      {
        name: "মাওলানা মিসবাহুল ইসলাম",
        role: "কল্যাণ ফান্ড উপকমিটি প্রধান",
        committeeType: "WELFARE",
        tag: "সিদ্ধান্ত ৩ • কল্যাণ উপকমিটি",
        district: "টাঙ্গাইল",
        phone: "01820433422",
        sortOrder: 1,
      },
      {
        name: "মাওলানা কায়কোবাদ",
        role: "কল্যাণ ফান্ড উপকমিটি সহকারী",
        committeeType: "WELFARE",
        tag: "সিদ্ধান্ত ৩ • কল্যাণ উপকমিটি",
        district: "নেত্রকোনা",
        phone: "01797117859",
        sortOrder: 2,
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      actorName: "System Seeder",
      action: "INITIAL_SEED",
      entityType: "SYSTEM",
      entityId: "2026",
      details: `Seeded ${membersData.length} members, 2026 contributions, 7 audit vouchers, 3 projects, 4 notices, and committee roster.`,
    },
  });

  console.log(`Seeded ${membersData.length} members and full organization data.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
