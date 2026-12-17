import type { DetectedGarment } from "@closet/shared";

export type SampleItem = Omit<DetectedGarment, "tempId" | "confidence"> & {
  categorySlug: string;
};
