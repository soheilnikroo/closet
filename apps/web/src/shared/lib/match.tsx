import type { MatchProps } from "@/shared/lib/match.types.js";

/**
 * Renders one of a keyed case map instead of stacking ternaries.
 */
export function Match<T extends string>({ value, cases, fallback = null }: MatchProps<T>) {
  return <>{cases[value] ?? fallback}</>;
}
