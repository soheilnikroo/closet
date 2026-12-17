import type { Recommendation } from "@closet/shared";
export type OutfitCardProps = {
  challenge?: {
    goal: number;
    count: number;
    logged: string[];
    onWear: (rec: Recommendation) => void;
  };
  recommendation: Recommendation;
  next?: Recommendation;
  onRefill?: () => Promise<boolean>;
  onAdvance?: () => void | Promise<void>;
  onReplace?: (entry: Recommendation["outfit"]["items"][number]) => void;
  onTryOn?: () => void;
  onLike?: () => void | Promise<void | boolean>;
  onDislike?: () => void | Promise<void | boolean>;
  onSave?: () => void;
  busy?: boolean;
  swipeable?: boolean;
};
