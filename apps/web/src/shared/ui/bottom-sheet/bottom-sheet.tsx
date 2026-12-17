import { AnimatePresence } from "motion/react";
import { createPortal } from "react-dom";

import type { BottomSheetProps } from "@/shared/ui/bottom-sheet/bottom-sheet.types.js";
import { SheetPanel } from "@/shared/ui/bottom-sheet/sheet-panel.js";

/**
 * Material 3 modal bottom sheet — scrim + surface-container-low, extra-large top corners.
 */
export function BottomSheet(props: BottomSheetProps) {
  if (typeof document === "undefined") {
    return null;
  }
  return createPortal(
    <AnimatePresence propagate>{props.open && <SheetPanel {...props} />}</AnimatePresence>,
    document.body,
  );
}
