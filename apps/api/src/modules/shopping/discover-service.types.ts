import type { DiscoverGapsResponse } from "@closet/shared";

export type DiscoverService = {
  getGaps: (userId: string) => Promise<DiscoverGapsResponse>;
};
