import type { DetectedGarment } from "@closet/shared";
import { resources } from "@closet/shared/copy";

const english = resources["en-GB"].translation;
const persian = resources["fa-IR"].translation;
const mockNames = new Map([
  [english.samples.shirt, persian.samples.shirt],
  [english.detection.trousers, persian.detection.trousers],
  [english.samples.sneakers, persian.samples.sneakers],
]);

export function localizeDetection(garment: DetectedGarment, language: string) {
  if (!language.startsWith("fa") || !garment.tempId.startsWith("mock-")) {
    return garment;
  }
  const name = mockNames.get(garment.name);
  if (!name) {
    return garment;
  }
  return { ...garment, name };
}
