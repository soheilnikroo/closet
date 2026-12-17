import type { DeckDecision } from "./deck.types";
export type DeckActionsProps = { disabled: boolean; decide: (action: DeckDecision) => void };
