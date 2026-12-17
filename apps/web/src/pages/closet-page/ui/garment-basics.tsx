import type { ClosetManualWizardSectionProps } from "@/pages/closet-page/ui/closet-manual-wizard.types.js";
import { TextField } from "@/shared/ui";
import { GarmentArt } from "@/shared/ui/garment-art.js";
import { PhotoGuide } from "@/shared/ui/photo-guide.js";

export function GarmentBasics({ state }: ClosetManualWizardSectionProps) {
  const {
    t,
    editing,
    review,
    setPhotoFile,
    guide,
    setGuide,
    preview,
    setChoosing,
    category,
    color,
    setCustomName,
    type,
    name,
    sampleChanged,
    item,
    detection,
  } = state;
  if (!category) {
    return null;
  }
  return (
    <div className="garment-basics">
      <div>
        <div className="garment-mini">
          <GarmentArt
            slot={category.slot}
            category={category.slug}
            color={color || "grey"}
            imageUrl={preview || (sampleChanged ? null : (item?.imageUrl ?? detection?.photo))}
            className="h-full"
          />
        </div>
        {!detection && (editing || review) && (
          <>
            {guide && (
              <PhotoGuide
                onPick={(files) => setPhotoFile(files[0])}
                onClose={() => setGuide(false)}
              />
            )}
            <button className="photo-pick" type="button" onClick={() => setGuide(true)}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path d="M3 7h4l2-3h6l2 3h4v13H3Z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              {t(preview || item?.imageUrl ? "studio.replace" : "studio.photo")}
            </button>
          </>
        )}
      </div>
      <div>
        <button
          type="button"
          className="edit-category"
          onClick={() => setChoosing(true)}
          aria-label={t("garment.category", { type })}
        >
          {type}
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m5 7 5 5 5-5" />
          </svg>
        </button>
        {(editing || review) && (
          <TextField
            label={t("closet.name")}
            maxLength={160}
            value={name}
            dir="auto"
            onChange={(event) => setCustomName(event.target.value)}
          />
        )}
      </div>
    </div>
  );
}
