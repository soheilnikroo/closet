import { lookExplanation } from "@closet/shared/wardrobe";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { LookReasonProps } from "@/features/outfit-card/ui/look-reason.types.js";

export function LookReason({ look, disabled }: LookReasonProps) {
  const [open, setOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div ref={root} className="why-look">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 3Q10 13 1 13Q10 13 10 22Q10 13 19 13Q10 13 10 3ZM19 1V9M15 5H23" />
        </svg>
        {t("experience.whyOutfit")}
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m5 12 5-5 5 5" />
        </svg>
      </button>
      {open && !disabled && (
        <p dir="auto" role="status" id={id}>
          {lookExplanation(look, i18n.language)}
        </p>
      )}
    </div>
  );
}
