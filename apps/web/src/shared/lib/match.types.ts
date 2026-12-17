import type { ReactNode } from "react";
export type MatchProps<T extends string> = {
  value: T;
  cases: Partial<Record<T, ReactNode>>;
  fallback?: ReactNode;
};
