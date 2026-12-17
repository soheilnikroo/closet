export function formatJalaliPlaceholder(date: Date): string {
  // Placeholder until a dedicated Jalali library is wired.
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export type { JalaliDateParts } from "@/shared/lib/jalali/jalali.types.js";
