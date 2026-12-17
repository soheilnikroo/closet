import type { CategoryGroup } from "@closet/shared/wardrobe";
import { CLOSET_SLOTS } from "@closet/shared/wardrobe";
import type { PropsWithChildren } from "react";

import type { ClosetManualWizardSectionProps } from "@/pages/closet-page/ui/closet-manual-wizard.types.js";
import { palette } from "@/pages/closet-page/ui/closet-manual-wizard.utils.js";
import { ClothingChoices } from "@/shared/ui/clothing-preference.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";

export function GarmentTypeStep({
  state,
  children,
}: PropsWithChildren<ClosetManualWizardSectionProps>) {
  const {
    t,
    categoryName,
    editing,
    setOverride,
    group,
    setGroup,
    term,
    setTerm,
    preference,
    categoryId,
    back,
    heading,
    chooseCategory,
    choices,
    busy,
    categories,
  } = state;

  return (
    <div className="choose-type">
      {children}
      <div className="type-heading">
        <button type="button" className="edit-back" onClick={back} aria-label={t("closet.back")}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
        </button>
        <div>
          <h3 ref={heading} tabIndex={-1}>
            {t("closet.typeQuestion")}
          </h3>
          {!editing && <p className="step-hint">{t("studio.typeHint")}</p>}
        </div>
      </div>
      <ClothingChoices value={preference} choose={setOverride} disabled={busy} />
      <input
        type="search"
        dir="auto"
        className="type-search"
        aria-label={t("studio.searchType")}
        placeholder={t("studio.searchType")}
        value={term}
        onChange={(event) => setTerm(event.currentTarget.value)}
      />
      {!term.trim() && (
        <div className="type-groups" role="group" aria-label={t("studio.category")}>
          {(["popular", ...CLOSET_SLOTS] satisfies CategoryGroup[]).map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={group === slot}
              onClick={() => setGroup(slot)}
            >
              {t(slot === "popular" ? "studio.popular" : "closet.slots." + slot)}
            </button>
          ))}
        </div>
      )}
      {!!categories.length && !choices.length && <p role="status">{t("studio.noTypes")}</p>}
      {!categories.length && <p role="status">{t("experience.loading")}</p>}
      <div className={group === "popular" && !term.trim() ? "garment-types" : "type-results"}>
        {choices.map((option, index) => (
          <button
            type="button"
            aria-pressed={option.id === categoryId}
            key={option.id}
            disabled={busy}
            onClick={() => chooseCategory(option.id)}
          >
            {group === "popular" && !term.trim() && (
              <GarmentArt
                category={option.slug}
                slot={option.slot}
                color={palette[index % palette.length]}
              />
            )}
            <span>{categoryName(option)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
