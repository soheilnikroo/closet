import type { ReviewPhotoProps } from "@/pages/closet-page/ui/review-photo.types.js";
import { useGarmentImage } from "@/shared/hooks/use-garment-image.js";

export function ReviewPhoto({ url }: ReviewPhotoProps) {
  const { source, observe } = useGarmentImage(url);
  return (
    <div ref={observe} className="review-photo">
      {!!source && <img alt="" src={source} />}
    </div>
  );
}
