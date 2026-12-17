import type { Occasion } from "@closet/shared";

export type OccasionChipsProps = {
  occasions: Occasion[];
  selectedOccasion: string | null;
  disabled?: boolean;
  language: string;
  onSelect: (slug: string) => void;
};
