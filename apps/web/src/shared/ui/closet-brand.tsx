import type { ClosetBrandProps } from "@/shared/ui/closet-brand.types.js";
import { ClosetMark } from "@/shared/ui/closet-mark.js";

export function ClosetBrand({ label = "Closet" }: ClosetBrandProps) {
  return (
    <span className="closet-brand">
      <ClosetMark />
      <span>{label}</span>
    </span>
  );
}

export { ClosetMark } from "@/shared/ui/closet-mark.js";
