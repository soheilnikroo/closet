import type { DetectedGarment } from "@closet/shared";
import { resources } from "@closet/shared/copy";

import { styleNote } from "@/infrastructure/ai/style-note.js";
import type { AiProviders, LlmProvider, VisionProvider } from "@/infrastructure/ai/types.js";
import { stylingCopy } from "@/locales/styling.js";
import { formatNote } from "@/locales/styling.utils.js";

const MOCK_DETECTIONS: DetectedGarment[] = [
  {
    tempId: "mock-top-1",
    categorySlug: "shirt",
    name: resources["en-GB"].translation.samples.shirt,
    primaryColor: "white",
    colors: ["white"],
    pattern: "solid",
    styleTags: ["smart_casual", "minimal"],
    seasons: ["spring", "summer", "autumn"],
    material: "cotton",
    formality: "smart_casual",
    fit: "oversized",
    warmthLevel: 2,
    confidence: 0.82,
  },
  {
    tempId: "mock-bottom-1",
    categorySlug: "trousers",
    name: resources["en-GB"].translation.detection.trousers,
    primaryColor: "black",
    colors: ["black"],
    pattern: "solid",
    styleTags: ["classic", "smart_casual"],
    seasons: ["all_season"],
    material: "cotton",
    formality: "smart_casual",
    fit: "regular",
    warmthLevel: 2,
    confidence: 0.79,
  },
  {
    tempId: "mock-shoes-1",
    categorySlug: "sneakers",
    name: resources["en-GB"].translation.samples.sneakers,
    primaryColor: "white",
    colors: ["white"],
    pattern: "solid",
    styleTags: ["casual", "sporty"],
    seasons: ["all_season"],
    material: "leather",
    formality: "casual",
    fit: "regular",
    warmthLevel: 1,
    confidence: 0.88,
  },
];

export function createMockVisionProvider(): VisionProvider {
  return {
    name: "mock",
    model: "mock-vision-v1",
    async analyzeClothing(input) {
      const hash = input.imageBytes.reduce((sum, byte) => (sum * 31 + byte) >>> 0, 0);
      const candidates =
        hash % 3 === 0
          ? MOCK_DETECTIONS
          : MOCK_DETECTIONS.filter((_item, index) => index === hash % MOCK_DETECTIONS.length);
      return candidates.map((item, index) => ({
        ...item,
        tempId: `mock-${Date.now()}-${index}`,
      }));
    },
  };
}

export function createMockLlmProvider(): LlmProvider {
  return {
    name: "mock",
    model: "mock-llm-v1",
    async parseStylistIntent(message, _locale) {
      const lower = message.toLowerCase();
      const occasionSlug = detectOccasion(lower);

      const preferredStyles: string[] = [];
      if (lower.includes("minimal") || lower.includes("مینیمال")) {
        preferredStyles.push("minimal");
      }
      if (lower.includes("casual") || lower.includes("کژوال")) {
        preferredStyles.push("casual");
      }
      if (lower.includes("formal") || lower.includes("رسمی")) {
        preferredStyles.push("formal");
      }

      const excludeKeywords: string[] = [];
      if (
        /(no|without|avoid|not|بدون|نمی‌خواهم|نمیخوام)/u.test(lower) &&
        (lower.includes("jeans") || lower.includes("جین"))
      ) {
        excludeKeywords.push("jeans");
      }

      for (const [en, fa] of [
        ["black", "مشکی"],
        ["white", "سفید"],
        ["red", "قرمز"],
        ["blue", "آبی"],
      ]) {
        if (!en || !fa) {
          continue;
        }
        const exclusions = ["no " + en, "without " + en, "بدون " + fa];
        if (exclusions.some((phrase) => lower.includes(phrase))) {
          excludeKeywords.push(en);
        }
      }
      if (/sport|gym|ورزش|اسپرت/u.test(lower)) {
        preferredStyles.push("sporty");
      }
      if (/classic|کلاسیک/u.test(lower)) {
        preferredStyles.push("classic");
      }
      return {
        occasionSlug,
        excludeKeywords,
        preferredStyles,
        notes: message.slice(0, 200),
      };
    },

    async explainOutfit({ pieces, itemNames, weatherSummary, occasion, locale }) {
      if (pieces?.length) {
        return styleNote(pieces, locale);
      }
      const copy = stylingCopy[locale];
      const sentences = [formatNote(copy.mockSummary, { pieces: itemNames.join(copy.separator) })];
      if (occasion) {
        sentences.push(formatNote(copy.occasion, { occasion }));
      }
      if (weatherSummary) {
        sentences.push(formatNote(copy.mockWeather, { weather: weatherSummary }));
      }
      sentences.push(copy.mockEnd);
      return sentences.join(" ");
    },
  };
}

export function createMockAiProviders(): AiProviders {
  return {
    vision: createMockVisionProvider(),
    llm: createMockLlmProvider(),
  };
}

function detectOccasion(lower: string) {
  if (lower.includes("university") || lower.includes("دانشگاه")) {
    return "university";
  }
  if (lower.includes("work") || lower.includes("کار")) {
    return "work";
  }
  if (lower.includes("party") || lower.includes("مهمانی")) {
    return "party";
  }
  if (lower.includes("formal") || lower.includes("رسمی")) {
    return "formal_event";
  }
  return null;
}
