import { prisma } from "./db";

export const DEFAULT_SITE_SETTINGS: Record<
  string,
  { label: string; value: string }
> = {
  hero_subtitle: {
    label: "হোমপেজ পরিচিতি বার্তা",
    value:
      "কুরআন ও সুন্নাহর নির্দেশনানুযায়ী পারস্পরিক সঞ্চয়, মোরাবাহা ব্যবসা, আপদকালীন কর্জে হাসানাহ এবং শিক্ষা-চিকিৎসা-স্বাবলম্বীকরণের মাধ্যমে সদস্যদের পাশে দাঁড়ানোর এক সম্মিলিত প্রয়াস।",
  },
  about_mission: {
    label: "লক্ষ্য ও উদ্দেশ্য (Mission)",
    value:
      "পারস্পরিক সঞ্চয়, হালাল ব্যবসা, আপদকালীন কর্জে হাসানাহ এবং সামাজিক কল্যাণমূলক কার্যক্রমের মাধ্যমে সদস্যদের আর্থিক উন্নয়ন ও সুদৃঢ় ভ্রাতৃত্বের বন্ধন গড়ে তোলা।",
  },
  about_vision: {
    label: "ভবিষ্যৎ রূপকল্প (Vision ২০২৬–২০৩০)",
    value:
      "২০২৬ থেকে ২০৩০ মেয়াদে কুরআন ও সুন্নাহর আদর্শে সম্পূর্ণ অরাজনৈতিক, স্বচ্ছ এবং আমানতদারিতার ভিত্তিতে একটি স্বনির্ভর ও সুশৃঙ্খল সামাজিক কল্যাণমূলক প্রতিষ্ঠান গড়ে তোলা।",
  },
  business_intro: {
    label: "ব্যবসা ও বাণিজ্যিক পরিচিতি",
    value:
      "শরীয়াহসম্মত মোরাবাহা পদ্ধতিতে পণ্য ক্রয়-বিক্রয়ের মাধ্যমে হালাল বিনিয়োগ ও পুঁজি বৃদ্ধি। ২০ নভেম্বর ২০২৬ সভার সিদ্ধান্ত অনুযায়ী আগামী ৫ বছর লভ্যাংশ পুনর্বিনিয়োগ করা হবে।",
  },
  social_intro: {
    label: "সামাজিক ও মানবিক কার্যক্রম পরিচিতি",
    value:
      "মূল ব্যবসায়িক তহবিল থেকে সম্পূর্ণ আলাদা কল্যাণ ফান্ড উপকমিটির মাধ্যমে শুধু শিক্ষা, চিকিৎসা ও মানুষকে স্বাবলম্বী করার কাজে ব্যয় এবং সুদমুক্ত কর্জে হাসানাহ সহায়তা প্রদান।",
  },
  contact_address: {
    label: "অস্থায়ী কার্যালয়ের ঠিকানা",
    value: "নন্দীপাড়া, বাসাবো, ঢাকা",
  },
  contact_phone: {
    label: "অফিশিয়াল যোগাযোগ নম্বর",
    value: "01898-288200",
  },
  contact_accounts_phone: {
    label: "হিসাব ও ক্যাশিয়ার নম্বর",
    value: "01317-863293",
  },
  contact_email: {
    label: "অফিশিয়াল ইমেইল (ঐচ্ছিক)",
    value: "",
  },
  contact_whatsapp: {
    label: "হোয়াটসঅ্যাপ নম্বর/লিংক (ঐচ্ছিক)",
    value: "",
  },
  contact_facebook: {
    label: "ফেসবুক পেজ লিংক (ঐচ্ছিক)",
    value: "",
  },
  contact_map_url: {
    label: "Google Maps লিংক (ঐচ্ছিক)",
    value: "",
  },
};

export type SiteSettingsMap = Record<string, string>;

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  const rows = await prisma.siteSetting.findMany();
  const map: SiteSettingsMap = {};

  for (const [k, def] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    map[k] = def.value;
  }
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function ensureCmsDefaults(): Promise<void> {
  // Ensure default SiteSetting rows exist without overwriting existing ones
  for (const [key, def] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: {
        key,
        label: def.label,
        value: def.value,
      },
    });
  }

  // Ensure existing seeded projects have proper category labels
  const projects = await prisma.project.findMany();
  for (const p of projects) {
    let targetCategory = p.category;
    if (p.title.includes("মোরাবাহা")) targetCategory = "BUSINESS";
    else if (p.title.includes("কর্জে হাসানাহ")) targetCategory = "HUMANITARIAN";
    else if (p.title.includes("কল্যাণ")) targetCategory = "SOCIAL";

    if (targetCategory !== p.category) {
      await prisma.project.update({
        where: { id: p.id },
        data: { category: targetCategory },
      });
    }
  }
}
