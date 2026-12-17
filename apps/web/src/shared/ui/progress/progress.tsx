import * as motion from "motion/react-m";
import { useTranslation } from "react-i18next";

import { cn, softSpring } from "@/shared/lib";
import type { ProgressProps } from "@/shared/ui/progress/progress.types.js";

/** Material 3 linear progress indicator — 4dp track. */
export function Progress({ value, label, className }: ProgressProps) {
  const { t } = useTranslation();
  const displayLabel = label ?? t("app.loading");
  const isIndeterminate = value === undefined;

  return (
    <div
      role="progressbar"
      aria-label={displayLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={isIndeterminate ? undefined : value}
      className={cn(
        "relative h-1 w-full overflow-hidden rounded-full bg-secondary-container",
        className,
      )}
    >
      {isIndeterminate && (
        <span className="absolute inset-y-0 w-1/3 animate-pulse rounded-full bg-primary" />
      )}
      {!isIndeterminate && (
        <motion.span
          className="absolute inset-y-0 start-0 rounded-full bg-primary"
          initial={false}
          animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          transition={softSpring}
        />
      )}
    </div>
  );
}
