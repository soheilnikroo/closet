import { useTranslation } from "react-i18next";

import { GuidedStylist } from "@/features/guided-stylist/guided-stylist.js";
import { BottomSheet } from "@/shared/ui";

import type { StylistChatSheetProps } from "./stylist-chat-sheet.types.js";
export function StylistChatSheet({ open, onClose }: StylistChatSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet open={open} title={t("guided.title")} onClose={onClose}>
      <GuidedStylist />
    </BottomSheet>
  );
}
