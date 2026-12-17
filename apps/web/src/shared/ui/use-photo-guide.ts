import { photoAllowed } from "@closet/shared/wardrobe";
import { useRef, useState } from "react";

import type { PhotoGuideProps } from "@/shared/ui/photo-guide.types.js";

export function usePhotoGuide({ onPick, onClose }: PhotoGuideProps) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);
  function choose(files: FileList | null) {
    const file = files?.[0];
    if (!files || !file) {
      return;
    }
    if (!photoAllowed(file.type, file.size)) {
      setInvalid(true);
      return;
    }
    onPick(files);
    onClose();
  }
  return { camera, gallery, invalid, choose };
}
