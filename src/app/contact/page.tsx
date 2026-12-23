import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/cms";
import { ContactView } from "@/components/contact/ContactView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "যোগাযোগ | আল-আমানাহ পরিষদ বাংলাদেশ",
  description:
    "আল-আমানাহ পরিষদ বাংলাদেশের দাপ্তরিক ঠিকানা, ফোন নম্বর ও সরাসরি বার্তা পাঠানোর ফর্ম।",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return <ContactView settings={settings} />;
}
