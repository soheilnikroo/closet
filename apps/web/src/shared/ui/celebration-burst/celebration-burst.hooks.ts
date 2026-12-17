import { useEffect } from "react";

import { CELEBRATION_DURATION_MS } from "@/shared/ui/celebration-burst/celebration-burst.constants.js";
import type { UseCelebrationTimeoutOptions } from "@/shared/ui/celebration-burst/celebration-burst.hooks.types.js";

export function useCelebrationTimeout({
  open,
  reduceMotion,
  onDone,
}: UseCelebrationTimeoutOptions) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const timeout = window.setTimeout(
      () => onDone?.(),
      reduceMotion ? CELEBRATION_DURATION_MS.reduced : CELEBRATION_DURATION_MS.full,
    );
    return () => window.clearTimeout(timeout);
  }, [open, onDone, reduceMotion]);
}
