import { useGarmentImage } from "@/shared/hooks/use-garment-image.js";
import { clothingColor } from "@/shared/lib/clothing-color.js";
import type { Props } from "@/shared/ui/garment-art.types.js";
import { drawings, equivalent, shapes } from "@/shared/ui/garment-art.utils.js";
export function GarmentArt({ slot, category, color = "green", imageUrl, className = "" }: Props) {
  const { source, observe } = useGarmentImage(imageUrl);
  if (source) {
    return (
      <img
        ref={observe}
        src={source}
        draggable={false}
        alt=""
        loading="lazy"
        decoding="async"
        width={320}
        height={320}
        className={`aspect-square w-full object-contain ${className}`}
      />
    );
  }
  const drawing = category ? drawings[equivalent[category] ?? category] : undefined;
  return (
    <svg
      ref={observe}
      viewBox="0 0 100 110"
      aria-hidden="true"
      className={`aspect-square w-full ${className}`}
    >
      <ellipse cx="50" cy="96" rx="29" ry="4" fill="currentColor" opacity=".07" />
      <path
        d={drawing?.[0] ?? shapes[slot] ?? shapes.top}
        fill={clothingColor(color)}
        stroke="currentColor"
        strokeOpacity=".35"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {drawing && (
        <path
          d={drawing[1]}
          fill="none"
          stroke={
            ["black", "navy", "indigo", "charcoal", "green", "brown"].includes(color)
              ? "white"
              : "#182c23"
          }
          strokeWidth="1.7"
          strokeLinejoin="round"
          strokeOpacity=".42"
        />
      )}
    </svg>
  );
}
