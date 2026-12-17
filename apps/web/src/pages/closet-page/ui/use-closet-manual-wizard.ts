import type { ClothingCategory, Season, UpdateClothingItemRequest } from "@closet/shared";
import { resources } from "@closet/shared/copy";
import { styleQuery } from "@closet/shared/state";
import { categoryChoices, materialValue, toggleSeason } from "@closet/shared/wardrobe";
import {
  materialLabel,
  type ClothingPreference,
  type CategoryGroup,
} from "@closet/shared/wardrobe";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { MANUAL_COLORS } from "@/pages/closet-page/closet-page.constants.js";
import type { ClosetManualWizardProps } from "@/pages/closet-page/ui/closet-manual-wizard.types.js";
import { useApiClient } from "@/shared/hooks";
import { isSampleName } from "@/shared/lib/garment-name.js";
import { garmentName } from "@/shared/lib/garment-name.js";

export function useClosetManualWizard({
  categories,
  initialCategory,
  item,
  detection,
  onBack,
  onCreate,
  busy,
}: ClosetManualWizardProps) {
  const { t, i18n } = useTranslation();
  const fa = i18n.language.startsWith("fa");
  const materials = resources[fa ? "fa-IR" : "en-GB"].translation.deck.materials;

  function categoryName(category: ClothingCategory) {
    if (fa) {
      return category.nameFa;
    }
    return category.name;
  }

  const source = item ?? detection;
  const editing = Boolean(source);
  const [review, setReview] = useState(false);
  const [photoFile, setPhotoFile] = useState<File>();
  const [guide, setGuide] = useState(false);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!photoFile) {
      return undefined;
    }
    const url = URL.createObjectURL(photoFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const api = useApiClient();
  const preferred = useQuery(styleQuery(api)).data?.styleProfile.clothingPreference ?? "all";
  const [override, setOverride] = useState<ClothingPreference>();
  const [group, setGroup] = useState<CategoryGroup>("popular");
  const [term, setTerm] = useState("");
  const preference = override ?? preferred;
  const [choosing, setChoosing] = useState(!initialCategory && !item);
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? initialCategory?.id);
  const category = categories.find((c) => c.id === categoryId) ?? initialCategory;
  const [color, setColor] = useState(source?.primaryColor ?? "");
  const [customName, setCustomName] = useState<string | null>(null);
  const originalName = item ? garmentName(item, i18n.language) : detection?.name;

  function autoName(type: string, colour: string) {
    const value = t("closet.colors." + colour.toLowerCase(), colour);
    if (!colour) {
      return type;
    }
    if (fa) {
      return type + " " + value;
    }
    return value + " " + type.toLowerCase();
  }

  const [seasons, setSeasons] = useState<Season[]>(
    source?.seasons.length ? source.seasons : ["all_season"],
  );

  const [labels, setLabels] = useState(source?.labels ?? []);
  const [draft, setDraft] = useState("");
  const [details, setDetails] = useState<UpdateClothingItemRequest>(() => {
    if (source) {
      return {
        fit: source.fit,
        formality: source.formality,
        warmthLevel: source.warmthLevel,
        material: materialLabel(source.material, materials),
        brand: source.brand,
        size: source.size,
      };
    }
    return {};
  });

  function withDraft() {
    const value = draft.trim();
    if (
      !value ||
      labels.length >= 8 ||
      labels.some((label) => label.toLowerCase() === value.toLowerCase())
    ) {
      return labels;
    }
    return [...labels, value];
  }

  function addLabel() {
    setLabels(withDraft());
    setDraft("");
  }

  function back() {
    if (choosing && category && editing) {
      setChoosing(false);
    } else {
      onBack();
    }
  }

  const detailsStep = review ? 3 : 2;
  const step = choosing || !category ? 1 : detailsStep;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (editing && step !== 1) {
      return;
    }
    const node = heading.current;
    const scroller = node?.closest(".sheet-scroll");
    if (scroller) {
      scroller.scrollTop = 0;
    }
    node?.focus({ preventScroll: true });
  }, [editing, step]);
  const type = category ? categoryName(category) : "";
  const colorName = color ? t("closet.colors." + color.toLowerCase(), color) : "";
  const changed = category?.id !== initialCategory?.id || color !== source?.primaryColor;
  function hasGeneratedName() {
    if (detection) {
      return true;
    }
    if (!item) {
      return false;
    }
    if (isSampleName(item)) {
      return true;
    }
    if (!initialCategory) {
      return false;
    }
    return item.name === autoName(categoryName(initialCategory), item.primaryColor);
  }

  function suggestedName() {
    if (customName !== null) {
      return customName;
    }
    if (changed && hasGeneratedName()) {
      return autoName(type, color);
    }
    return originalName ?? autoName(type, color);
  }

  const name = suggestedName();
  const showDetails = editing || review;
  const canSave = Boolean(category && color && name.trim()) && !busy;
  function previousStep() {
    if (editing) {
      onBack();
      return;
    }
    if (review) {
      setReview(false);
      return;
    }
    setChoosing(true);
  }

  const colorOptions: string[] =
    color && !MANUAL_COLORS.some((c) => c === color)
      ? [color, ...MANUAL_COLORS]
      : [...MANUAL_COLORS];

  const samplePhoto =
    item?.sourceType === "sample_catalog" && item.imageUrl?.startsWith("/catalog/");
  const sampleChanged = samplePhoto && changed;
  const originalPhoto = sampleChanged ? null : (item?.imageUrl ?? detection?.photo);
  const imageUrl = preview || originalPhoto;

  function save() {
    if (!category || !canSave) {
      return;
    }
    onCreate({
      ...details,
      size: details.size?.trim() || null,
      material: materialValue(details.material, materials),
      ...(photoFile ? { photoFile } : {}),
      ...(details.brand !== undefined ? { brand: details.brand?.trim() || null } : {}),
      categoryId: category.id,
      name: item && name.trim() === garmentName(item, i18n.language) ? item.name : name.trim(),
      primaryColor: color,
      seasons,
      labels: withDraft(),
    });
  }
  function chooseCategory(id: string) {
    if (detection && categoryId !== id) {
      setDetails({ brand: details.brand });
      setSeasons(["all_season"]);
    }
    setCategoryId(id);
    setChoosing(false);
  }
  function chooseSeason(value: Season) {
    setSeasons(toggleSeason(seasons, value));
  }
  const choices = categoryChoices(categories, preference, group, term);
  return {
    t,
    i18n,
    categoryName,
    editing,
    review,
    setReview,
    setPhotoFile,
    guide,
    setGuide,
    preview,
    setOverride,
    group,
    setGroup,
    term,
    setTerm,
    preference,
    choosing,
    setChoosing,
    categoryId,
    category,
    color,
    setColor,
    setCustomName,
    seasons,
    labels,
    setLabels,
    draft,
    setDraft,
    details,
    setDetails,
    addLabel,
    back,
    step,
    heading,
    type,
    colorName,
    name,
    colorOptions,
    imageUrl,
    showDetails,
    canSave,
    previousStep,
    save,
    chooseCategory,
    chooseSeason,
    choices,
    busy,
    categories,
    item,
    detection,
    onBack,
  };
}
