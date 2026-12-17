import type { CollectionInput } from "@closet/shared";

export type CollectionFormProps = {
  initial?: CollectionInput;
  busy: boolean;
  submitLabel: string;
  onSubmit: (value: CollectionInput) => void;
};
