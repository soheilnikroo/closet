import type { CelebrationKind } from "@/shared/ui";

export type Celebration = {
  open: boolean;
  kind: CelebrationKind;
  label: string;
};
export type PendingBatch = { id: string; ready: Promise<boolean> };
