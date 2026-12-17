import { createContext, useContext } from "react";

import type { ScreenState } from "@/layout/screen-context.types";

export const ScreenContext = createContext<ScreenState | null>(null);
export function useScreen() {
  const state = useContext(ScreenContext);
  if (!state) {
    throw new Error("Missing closet session");
  }
  return state;
}
