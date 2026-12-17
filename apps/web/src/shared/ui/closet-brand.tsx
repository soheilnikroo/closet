import type { ClosetBrandProps } from "./closet-brand.types.js";
import { ClosetMark } from "./closet-mark.js";

export function ClosetBrand({ label = "Closet" }: ClosetBrandProps) {
  return (
    <span className="closet-brand">
      <ClosetMark />
      <span>{label}</span>
    </span>
  );
}

export { ClosetMark } from "./closet-mark.js";
