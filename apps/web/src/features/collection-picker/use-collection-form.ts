import { collectionInputSchema, type CollectionInput } from "@closet/shared";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { CollectionFormProps } from "@/features/collection-picker/collection-form.types.js";

export function useCollectionForm(
  initial: CollectionFormProps["initial"],
  onSubmit: CollectionFormProps["onSubmit"],
) {
  const { t } = useTranslation();
  const [value, setValue] = useState<CollectionInput>(
    initial ?? { name: "", color: "forest", season: "any" },
  );
  const [error, setError] = useState("");

  function submit() {
    const result = collectionInputSchema.safeParse(value);
    if (!result.success) {
      setError(t("collections.nameRequired"));
      return;
    }
    setError("");
    onSubmit(result.data);
  }
  function chooseSeason(input: string) {
    const result = collectionInputSchema.shape.season.safeParse(input);
    if (result.success) {
      setValue((prev) => ({ ...prev, season: result.data }));
    }
  }
  return {
    value,
    setValue,
    error,
    submit,
    chooseSeason,
    seasons: collectionInputSchema.shape.season.unwrap().options,
    colors: collectionInputSchema.shape.color.unwrap().options,
  };
}
