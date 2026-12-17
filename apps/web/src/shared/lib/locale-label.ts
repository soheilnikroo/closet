export function localeLabel(language: string, en: string, fa: string): string {
  if (language === "fa-IR") {
    return fa;
  }
  return en;
}
