import type { ReactNode } from "react";

export type SheetProps = {
  title: string;
  close: () => void;
  children: ReactNode;
  footer?: ReactNode;
};
