import { OutfitCard } from "@/features/outfit-card/outfit-card.js";

import type { ChatRecommendationsProps } from "./chat-recommendations.types.js";
export function ChatRecommendations({ recommendations, ...props }: ChatRecommendationsProps) {
  return (
    <div className="space-y-4 empty:hidden">
      {recommendations.map((recommendation) => (
        <OutfitCard key={recommendation.id} recommendation={recommendation} {...props} />
      ))}
    </div>
  );
}
