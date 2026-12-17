import type { DetectedGarment, Recommendation, StyleTag } from "@closet/shared";
import type { ClothingPreference } from "@closet/shared/wardrobe";

export type SharedStepProps = {
  busy: boolean;
  t: (key: string) => string;
};

export type StylesStepProps = SharedStepProps & {
  styles: StyleTag[];
  preference: ClothingPreference;
  setPreference: (next: ClothingPreference) => void;
  onToggle: (style: StyleTag) => void;
  onContinue: () => void;
  onSkip: () => void;
};

export type CityStepProps = SharedStepProps & {
  language: string;
  cities: Array<{ id: string; name: string; nameFa: string }>;
  cityId: string | null;
  onSelect: (id: string) => void;
  onContinue: () => void;
  onSkip: () => void;
};

export type ClothingStepProps = SharedStepProps & {
  onUpload: (files: FileList | null) => void;
  onSample: () => void;
  onSkip: () => void;
};

export type ReviewStepProps = SharedStepProps & {
  detections: DetectedGarment[];
  onConfirm: (accepted: DetectedGarment[]) => void;
  onBack: () => void;
};

export type FirstOutfitStepProps = SharedStepProps & {
  recommendation: Recommendation;
  onFeedback: (action: "like" | "dislike" | "regenerate") => void;
};
