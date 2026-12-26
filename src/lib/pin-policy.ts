import crypto from "node:crypto";
import { toEnDigits } from "./bengali";
import { verifyPin } from "./crypto";

export function normalizePinInput(pin: string): string {
  return toEnDigits(pin).trim();
}

function hasSequentialRun(digits: string, minRun = 4): boolean {
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < digits.length; i++) {
    const prev = digits.charCodeAt(i - 1);
    const curr = digits.charCodeAt(i);
    if (curr === prev + 1) {
      asc++;
      desc = 1;
    } else if (curr === prev - 1) {
      desc++;
      asc = 1;
    } else {
      asc = 1;
      desc = 1;
    }
    if (asc >= minRun || desc >= minRun) return true;
  }
  return false;
}

function hasRepeatingPattern(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits)) return true;
  if (/(\d)\1{3,}/.test(digits)) return true;
  // Detect simple repeated 2- or 3-digit blocks like 121212 or 123123
  if (/^(\d{2})\1+$/.test(digits) || /^(\d{3})\1+$/.test(digits)) return true;
  return false;
}

function containsMemberNumber(digits: string, memberNo: number): boolean {
  if (memberNo <= 0) return false;
  const noStr = String(memberNo);
  const pad2 = noStr.padStart(2, "0");
  const pad3 = noStr.padStart(3, "0");
  if (digits.includes(pad2) || digits.includes(pad3)) return true;
  if (memberNo >= 10 && digits.includes(noStr)) return true;
  if (memberNo < 10 && new RegExp(`^${noStr}0+$`).test(digits)) return true;
  return false;
}

function containsPhoneFragment(digits: string, phone: string | null): boolean {
  if (!phone) return false;
  const phoneDigits = toEnDigits(phone).replace(/\D/g, "");
  if (phoneDigits.length < 4) return false;
  for (let i = 0; i <= phoneDigits.length - 4; i++) {
    const chunk = phoneDigits.slice(i, i + 4);
    if (digits.includes(chunk)) return true;
  }
  return false;
}

export function validateStrongPin(
  rawPin: string,
  member: { memberNo: number; phone: string | null; pinHash?: string }
): { valid: true; pin: string } | { valid: false; error: string } {
  const pin = normalizePinInput(rawPin);

  if (!/^\d{6,20}$/.test(pin)) {
    return {
      valid: false,
      error: "নতুন পিন কমপক্ষে ৬ অঙ্কের (শুধুমাত্র সংখ্যা) হতে হবে।",
    };
  }

  if (hasRepeatingPattern(pin)) {
    return {
      valid: false,
      error: "একই অঙ্ক বারবার বা পুনরাবৃত্ত প্যাটার্ন দিয়ে পিন তৈরি করা যাবে না।",
    };
  }

  if (hasSequentialRun(pin, 4)) {
    return {
      valid: false,
      error: "ধারাবাহিক সংখ্যা (যেমন ১২৩৪ বা ৬৫৪৩) দিয়ে পিন তৈরি করা যাবে না।",
    };
  }

  if (containsMemberNumber(pin, member.memberNo)) {
    return {
      valid: false,
      error: "পিনের ভেতরে আপনার সদস্য নম্বর ব্যবহার করা যাবে না।",
    };
  }

  if (containsPhoneFragment(pin, member.phone)) {
    return {
      valid: false,
      error: "পিনের ভেতরে আপনার মোবাইল নম্বরের কোনো অংশ ব্যবহার করা যাবে না।",
    };
  }

  if (member.pinHash && verifyPin(pin, member.pinHash)) {
    return {
      valid: false,
      error: "নতুন পিন অবশ্যই পূর্বের বা অস্থায়ী পিন থেকে আলাদা হতে হবে।",
    };
  }

  return { valid: true, pin };
}

export function generateTemporaryPin(member: {
  memberNo: number;
  phone: string | null;
}): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = String(crypto.randomInt(10000000, 100000000));
    const check = validateStrongPin(candidate, member);
    if (check.valid) return candidate;
  }
  return String(crypto.randomInt(10000000, 100000000));
}
