import type { Metadata } from "next";
import { Hind_Siliguri, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bn",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "আল-আমানাহ পরিষদ বাংলাদেশ | ভ্রাতৃত্ব, বন্ধন, ঐক্য",
    template: "%s",
  },
  description:
    "কুরআন ও সুন্নাহর নির্দেশনানুযায়ী পারস্পরিক সঞ্চয়, মোরাবাহা ব্যবসা, কর্জে হাসানাহ এবং সামাজিক কল্যাণের ডিজিটাল পোর্টাল।",
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    title: "আল-আমানাহ পরিষদ বাংলাদেশ | ভ্রাতৃত্ব, বন্ধন, ঐক্য",
    description:
      "অরাজনৈতিক, সামাজিক, ব্যবসায়িক ও মানবিক কল্যাণমূলক ডিজিটাল পোর্টাল।",
    images: [{ url: "/logo.png", width: 512, height: 512, alt: "Al-Amanah Parishad" }],
  },
  twitter: {
    card: "summary",
    title: "আল-আমানাহ পরিষদ বাংলাদেশ",
    description: "ভ্রাতৃত্ব, বন্ধন, ঐক্য • স্থাপিত ২০২৬ ইং",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoSansBengali.variable}`}
    >
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
