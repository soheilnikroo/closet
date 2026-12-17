export type FieldProps = {
  label: string;
  value: string;
  change: (v: string) => void;
  max?: number;
  placeholder?: string;
  hint?: string;
};
