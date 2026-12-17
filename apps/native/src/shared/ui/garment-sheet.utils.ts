import { resources } from "@closet/shared/copy";

export function colorName(lang: keyof typeof resources, color: string) {
  const colors: Record<string, string> = resources[lang].translation.closet.colors;
  return colors[color] ?? color;
}
