import { useGarmentImage } from "@/shared/hooks/use-garment-image.js";

import type { ReviewPhotoProps } from "./review-photo.types.js";

export function ReviewPhoto({ url }: ReviewPhotoProps) {
  const { source, observe } = useGarmentImage(url);
  return (
    <div ref={observe} className="review-photo">
      {source ? <img alt="" src={source} /> : null}
    </div>
  );
}
