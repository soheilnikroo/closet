import { File } from "expo-file-system";

import type { LocalPhotoPart } from "@/features/editor/photo.types";
export async function prepareForm(uri: string) {
  const form = new FormData();
  // React Native serializes the enumerable URI field of a multipart part.
  const file = new File(uri);
  const part: LocalPhotoPart = { uri: file.uri, name: "garment.jpg", type: "image/jpeg" };
  form.append("file", part);
  return form;
}
