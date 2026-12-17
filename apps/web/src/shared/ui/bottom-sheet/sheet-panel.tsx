import * as motion from "motion/react-m";
import { useTranslation } from "react-i18next";

import { softSpring } from "@/shared/lib";
import type { BottomSheetProps } from "@/shared/ui/bottom-sheet/bottom-sheet.types.js";
import { useSheetPanel } from "@/shared/ui/bottom-sheet/use-sheet-panel.js";

export function SheetPanel({ title, onClose, children, fullScreen = false }: BottomSheetProps) {
  const { t } = useTranslation();
  const { dialog, open, y, reduce, handle } = useSheetPanel(onClose, fullScreen);
  const entryOffset = fullScreen ? 16 : 36;
  return (
    <div
      inert={!open}
      style={{ pointerEvents: open ? undefined : "none" }}
      data-closing={!open}
      data-full={fullScreen}
      className="sheet-layer fixed inset-0 z-50 flex items-end justify-center sm:items-center"
    >
      <motion.button
        hidden={fullScreen}
        tabIndex={-1}
        type="button"
        aria-label={t("common.close")}
        className="absolute inset-0 bg-scrim/32"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.12 } }}
        transition={{ duration: reduce ? 0 : 0.16 }}
        onClick={onClose}
      />
      <motion.div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open || undefined}
        aria-label={title}
        className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-surface px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] shadow-elevation-3 sm:rounded-[1.75rem]"
        style={{ y }}
        initial={reduce ? false : { y: entryOffset, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{
          y: reduce ? 0 : y.get() + 24,
          opacity: 0,
          transition: { duration: reduce ? 0 : 0.13, ease: [0.4, 0, 1, 1] },
        }}
        transition={{ duration: reduce ? 0 : 0.18, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div
          aria-hidden="true"
          className="flex h-5 shrink-0 touch-none items-start justify-center"
          {...handle}
        >
          <span className="h-1 w-8 rounded-full bg-on-surface-variant/40" />
        </div>
        <div className="sheet-header mb-4 flex shrink-0 items-center justify-between gap-3">
          <h2 className="md-title-large text-on-surface">{title}</h2>
          <motion.button
            type="button"
            className="md-state-layer md-label-large min-h-11 min-w-11 rounded-full px-3 py-2 text-primary"
            onClick={onClose}
            whileTap={{ scale: 0.96 }}
            transition={softSpring}
          >
            <span className="relative z-10">{t("common.close")}</span>
          </motion.button>
        </div>
        <div className="sheet-scroll min-h-0 overflow-y-auto overscroll-contain px-1">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
