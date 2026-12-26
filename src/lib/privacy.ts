export interface ProjectLike {
  id: number;
  title: string;
  category: string;
  status: string;
  progress: number;
  budgetLabel: string;
  investedAmount: number;
  icon: string;
  imageUrl?: string | null;
  publishedDateLabel: string;
  shortDesc: string;
  fullDesc: string;
  updatesJson?: string;
  sortOrder?: number;
}

const BD_PHONE_RE =
  /\(?\s*(?:\+?88[-\s]?)?(?:01[3-9]\d[-\s]?\d{2}[-\s]?\d{5}|01[3-9]\d{8}|০১[৩-৯][০-৯]{1}[-\s]?[০-৯]{2}[-\s]?[০-৯]{5}|০১[৩-৯][০-৯]{8})\s*\)?/g;

const MONEY_EXPR_RE =
  /\(?\s*(?:(?:এ\s*পর্যন্ত\s*(?:ব্যয়|বিনিয়োগ|প্রদানকৃত|সংগ্রহ)?|মোট)\s*)?(?:৳\s*[0-9,০-৯]+(?:\s*\/-)?|[0-9,০-৯]+\s*\/-\s*(?:টাকা)?|[0-9,০-৯]+\s*টাকা)\s*\)?/g;

export function sanitizePublicText(text: string): string {
  if (!text) return "";
  return text
    .replace(BD_PHONE_RE, " [নম্বর সংরক্ষিত]")
    .replace(MONEY_EXPR_RE, " [তথ্য সংরক্ষিত]")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,।.;:])/g, "$1")
    .trim();
}

export function sanitizeProjectForViewer(
  project: ProjectLike,
  isLoggedIn: boolean
) {
  const rawUpdates = JSON.parse(project.updatesJson || "[]") as Array<{
    date: string;
    note: string;
  }>;

  if (isLoggedIn) {
    return {
      ...project,
      updates: rawUpdates,
    };
  }

  return {
    ...project,
    budgetLabel: "আর্থিক তথ্য সদস্যদের জন্য সংরক্ষিত",
    investedAmount: null as number | null,
    shortDesc: sanitizePublicText(project.shortDesc),
    fullDesc: sanitizePublicText(project.fullDesc),
    updates: rawUpdates.map((u) => ({
      date: u.date,
      note: sanitizePublicText(u.note),
    })),
  };
}
