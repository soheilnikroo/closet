import { brands } from "@closet/shared/wardrobe";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TextField } from "@/shared/ui";
import { PieceIcon } from "@/shared/ui/piece-icon.js";

import type { BrandFieldProps } from "./brand-field.types.js";

export function BrandField({ value, onChange }: BrandFieldProps) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const matches = brands.filter((b) =>
    b.toLocaleLowerCase().includes(value.trim().toLocaleLowerCase()),
  );
  return (
    <div
      className="brand-field"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <TextField
        label={t("experience.brand")}
        className="brand-input"
        dir="auto"
        maxLength={120}
        placeholder={t("studio.brandHint")}
        autoComplete="off"
        value={value}
        onFocus={() => setFocused(true)}
        onChange={(event) => {
          setFocused(true);
          onChange(event.target.value);
        }}
      />
      <span className="brand-tag">
        <PieceIcon name="tag" />
      </span>
      {matches.length && (focused || !value) ? (
        <div
          className="brand-list"
          data-open={focused}
          role="group"
          aria-label={t("studio.brands")}
        >
          {matches.map((brand) => (
            <button
              type="button"
              key={brand}
              aria-pressed={value === brand}
              onPointerDown={(event) => {
                if (event.pointerType === "mouse") {
                  event.preventDefault();
                }
              }}
              onClick={() => {
                onChange(brand);
                setFocused(false);
              }}
            >
              <span aria-hidden="true" dir="auto">
                {brand
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)
                  .toLocaleUpperCase()}
              </span>
              <bdi>{brand}</bdi>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
