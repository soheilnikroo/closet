export type ActionProps = {
  label: string;
  press: () => void;
  tone?: "primary" | "soft" | "plain" | "danger";
  disabled?: boolean;
  selected?: boolean;
  icon?: string;
};
