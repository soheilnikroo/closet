export function toChatLocale(language: string): "fa-IR" | "en-GB" {
  if (language === "fa-IR") {
    return "fa-IR";
  }
  return "en-GB";
}
