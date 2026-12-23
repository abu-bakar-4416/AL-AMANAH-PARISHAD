import type { Metadata } from "next";
import { ConstitutionView } from "@/components/constitution/ConstitutionView";

export const metadata: Metadata = {
  title: "গঠনতন্ত্র ও নীতিমালা",
  description: "আল-আমানাহ পরিষদ বাংলাদেশ-এর শেয়ার ও চাঁদা কাঠামো, লভ্যাংশ বণ্টন নীতি এবং সাংগঠনিক নিয়মাবলি।",
};

export default function ConstitutionPage() {
  return <ConstitutionView />;
}
