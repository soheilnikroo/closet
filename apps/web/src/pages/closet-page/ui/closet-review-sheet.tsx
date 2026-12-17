import { ClosetManualWizard } from "@/pages/closet-page/ui/closet-manual-wizard.js";
import type { ClosetReviewSheetProps } from "@/pages/closet-page/ui/closet-review-sheet.types.js";
import { ReviewPhoto } from "@/pages/closet-page/ui/review-photo.js";
import { useClosetReviewSheet } from "@/pages/closet-page/ui/use-closet-review-sheet.js";
import { clothingColor } from "@/shared/lib/clothing-color.js";
import { BottomSheet, Button } from "@/shared/ui";

export function ClosetReviewSheet(props: ClosetReviewSheetProps) {
  const {
    open,
    error,
    title,
    hint,
    confirmLabel,
    busy,
    garments,
    categories,
    photo,
    onClose,
    onToggle,
    onConfirm,
  } = props;
  const { t, setEditing, current, correct } = useClosetReviewSheet(props);

  if (current) {
    return (
      <BottomSheet
        fullScreen
        open={open}
        title={t("garment.edit")}
        onClose={() => setEditing(null)}
      >
        <ClosetManualWizard
          categories={categories}
          initialCategory={categories.find((c) => c.slug === current.categorySlug) ?? null}
          detection={{ ...current, photo }}
          busy={busy}
          onBack={() => setEditing(null)}
          onCreate={correct}
        />
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      fullScreen
      open={open}
      title={title}
      onClose={() => {
        if (!busy) {
          onClose();
        }
      }}
    >
      <div className="photo-review">
        {photo && <ReviewPhoto url={photo} />}
        <p className="text-sm text-on-surface-variant">{hint}</p>
        {garments.map((garment) => (
          <div className="detection-row" key={garment.tempId}>
            <button
              type="button"
              className="detection"
              aria-pressed={garment.accepted}
              disabled={busy}
              onClick={() => onToggle(garment.tempId)}
            >
              <i
                aria-hidden="true"
                style={{ backgroundColor: clothingColor(garment.primaryColor) }}
              />
              <span>
                <strong>{garment.name}</strong>
                <small>{t("closet.colors." + garment.primaryColor, garment.primaryColor)}</small>
              </span>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {garment.accepted && <path d="m6 12 4 4 8-8" />}
              </svg>
            </button>
            <button
              type="button"
              className="correct-piece"
              aria-label={t("garment.correct", { name: garment.name })}
              disabled={busy}
              onClick={() => setEditing(garment.tempId)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m4 16 13-13 4 4L8 20l-5 1 1-5Zm10-10 4 4" />
              </svg>
            </button>
          </div>
        ))}
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
        <div className="garment-footer">
          <Button
            fullWidth
            size="lg"
            disabled={busy || !garments.some((g) => g.accepted)}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
