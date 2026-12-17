import type { Season } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { styleQuery } from "@closet/shared/state";
import {
  garmentName,
  pieceGuide,
  toggleSeason,
  materialValue,
  materialLabel,
  categoryChoices,
  type CategoryGroup,
  type ClothingPreference,
} from "@closet/shared/wardrobe";
import { useQuery } from "@tanstack/react-query";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as Picker from "expo-image-picker";
import { useState } from "react";
import { Platform } from "react-native";

import { prepareForm } from "@/features/editor/photo";
import type { PieceEditorProps } from "@/features/editor/piece-editor.types";
import { useSession } from "@/shared/session/session";

export function usePieceEditor({ item, categories, saved, close }: PieceEditorProps) {
  const { c, api, fa, lang } = useSession();
  const [step, setStep] = useState<"start" | "type" | "color" | "review" | "photo">(
    item ? "review" : "start",
  );

  const preferred = useQuery(styleQuery(api)).data?.styleProfile.clothingPreference ?? "all";
  const [override, setOverride] = useState<ClothingPreference>();
  const [group, setGroup] = useState<CategoryGroup>("popular");
  const [term, setTerm] = useState("");
  const preference = override ?? preferred;
  const choices = categoryChoices(categories, preference, group, term);
  const [type, setType] = useState(categories.find((cat) => cat.id === item?.categoryId));
  const [color, setColor] = useState(item?.primaryColor ?? "");
  const [custom, setCustom] = useState<string>();
  const [brand, setBrand] = useState(item?.brand ?? "");
  const [size, setSize] = useState(item?.size ?? "");
  const [material, setMaterial] = useState(() => materialLabel(item?.material, c.deck.materials));
  const guide = pieceGuide(type ?? { slot: "top", slug: "shirt" }, c.garment.oneSize);
  const [seasons, setSeasons] = useState<Season[]>(item?.seasons ?? ["all_season"]);
  const [fit, setFit] = useState(item?.fit ?? null);
  const [photo, setPhoto] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const colors: Record<string, string> = c.closet.colors;
  const typeName = fa ? type?.nameFa : type?.name;
  const shade = colors[color] ?? color;
  const parts = fa ? [typeName, shade] : [shade, typeName?.toLowerCase()];
  const initialName = item ? garmentName(item, lang) : parts.filter(Boolean).join(" ");
  const name = custom ?? initialName;

  async function processPhoto(asset: Picker.ImagePickerAsset) {
    const context = ImageManipulator.manipulate(asset.uri);
    if (Math.max(asset.width, asset.height) > 1600) {
      context.resize(asset.width > asset.height ? { width: 1600 } : { height: 1600 });
    }
    const image = await context.renderAsync();
    try {
      const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.84 });
      setPhoto(result.uri);
      setStep(type ? "review" : "type");
    } finally {
      image.release();
      context.release();
    }
  }

  async function pick(camera: boolean) {
    if (busy) {
      return;
    }
    setError("");
    setBusy(true);
    try {
      if (
        camera &&
        Platform.OS !== "web" &&
        !(await Picker.requestCameraPermissionsAsync()).granted
      ) {
        setError(c.photoGuide.permission);
        return;
      }
      const result = await (camera ? Picker.launchCameraAsync : Picker.launchImageLibraryAsync)({
        mediaTypes: ["images"],
        quality: 1,
        exif: false,
      });
      if (!result.canceled && result.assets[0]) {
        await processPhoto(result.assets[0]);
      }
    } catch {
      setError(c.studio.invalid);
    } finally {
      setBusy(false);
    }
  }

  const complete = Boolean(name.trim() && type && color);
  const canSave = complete && !busy;
  async function commit(remove = false) {
    if (busy) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (remove && item) {
        await api.deleteItem(item.id);
      } else if (type && canSave) {
        const media = photo ? await api.uploadMedia(await prepareForm(photo), "attach") : null;
        const body = {
          name: item && name.trim() === initialName ? item.name : name.trim(),
          brand: brand.trim() || null,
          material: materialValue(material, c.deck.materials),
          size: size.trim() || null,
          fit,
          seasons,
          categoryId: type.id,
          primaryColor: color,
          colors: color === item?.primaryColor ? item.colors : [color],
          ...(media ? { mediaId: media.media.id } : {}),
        };
        if (item) {
          await api.updateItem(item.id, body);
        } else {
          await api.createItem(body);
        }
      } else {
        return;
      }
      await saved();
    } catch (reason) {
      setError(requestErrorMessage(reason, lang));
    } finally {
      setBusy(false);
    }
  }

  function back() {
    if (step === "photo") {
      setStep(type ? "review" : "start");
    } else if (step === "type") {
      setStep(item ? "review" : "start");
    } else if (step === "color") {
      setStep("type");
    } else if (step === "review" && !item) {
      setStep("color");
    } else {
      close();
    }
  }
  function chooseSeason(season: Season) {
    setSeasons(toggleSeason(seasons, season));
  }
  return {
    categories,
    item,
    close,
    c,
    fa,
    step,
    setStep,
    setOverride,
    group,
    setGroup,
    term,
    setTerm,
    preference,
    choices,
    type,
    setType,
    color,
    setColor,
    setCustom,
    brand,
    setBrand,
    size,
    setSize,
    material,
    setMaterial,
    guide,
    seasons,
    chooseSeason,
    fit,
    setFit,
    photo,
    confirm,
    setConfirm,
    busy,
    canSave,
    error,
    colors,
    typeName,
    name,
    pick,
    commit,
    back,
  };
}
