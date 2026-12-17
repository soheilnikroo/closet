import type { ClosetViewMode } from "@/pages/closet-page/closet-page.types.js";

export function closetView(loaded: boolean, total: number, visible: number): ClosetViewMode {
  if (!loaded) {
    return "loading";
  }
  if (total === 0) {
    return "empty";
  }
  if (visible === 0) {
    return "filteredEmpty";
  }
  return "grid";
}
