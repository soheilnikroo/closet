import type { ReactNode } from "react";

export type BottomSheetProps = {
  open: boolean;
  fullScreen?: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};
