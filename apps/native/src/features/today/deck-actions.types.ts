import type { DeckDecision } from "@/features/today/deck.types";
export type DeckActionsProps = { disabled: boolean; decide: (action: DeckDecision) => void };
