import type { ReactNode } from "react";

export type SelectFieldProps = {
  label: string;
  value: string | number;
  onValueChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
};

export type SelectOptionProps = { value: string | number; children: ReactNode; disabled?: boolean };
