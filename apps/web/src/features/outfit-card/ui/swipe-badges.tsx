import { useTransform, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";

import type { SwipeBadgesProps } from "@/features/outfit-card/ui/swipe-badges.types.js";
export function SwipeBadges({ x, threshold }: SwipeBadgesProps) {
  const reduce = useReducedMotion();
  const like = useTransform(x, [8, threshold], [0, 1]);
  const pass = useTransform(x, [-threshold, -8], [1, 0]);
  const scale = useTransform(x, [-threshold, 0, threshold], [1, 0.78, 1]);
  return (
    <div dir="ltr" className="swipe-cues" aria-hidden="true">
      <motion.div
        className="swipe-cue positive"
        style={{ opacity: like, scale: reduce ? 1 : scale }}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21 3.8 13C-2 7 6-1 12 6c6-7 14 1 8.2 7Z" />
        </svg>
      </motion.div>
      <motion.div
        className="swipe-cue negative"
        style={{ opacity: pass, scale: reduce ? 1 : scale }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3.3"
        >
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </motion.div>
    </div>
  );
}
