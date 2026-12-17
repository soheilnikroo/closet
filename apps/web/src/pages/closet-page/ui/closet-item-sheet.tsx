import type { ClosetItemSheetProps } from "@/pages/closet-page/ui/closet-item-sheet.types.js";
import { ClosetManualWizard } from "@/pages/closet-page/ui/closet-manual-wizard.js";
import { useClosetItemSheet } from "@/pages/closet-page/ui/use-closet-item-sheet.js";
import { BottomSheet, Button } from "@/shared/ui";
import { GarmentSummary } from "@/shared/ui/garment-summary.js";

export function ClosetItemSheet(props: ClosetItemSheetProps) {
  const { item, categories, busy, error, onClose, onSave, onDelete } = props;
  const { t, mode, setMode, name, category, more } = useClosetItemSheet(props);

  return (
    <BottomSheet
      fullScreen={mode === "edit"}
      open
      title={mode === "edit" ? t("garment.edit") : name}
      onClose={() => {
        if (!busy) {
          onClose();
        }
      }}
    >
      {error && (
        <p role="alert" className="mb-3 text-sm text-error">
          {error}
        </p>
      )}
      {mode === "edit" && (
        <ClosetManualWizard
          item={item}
          categories={categories}
          initialCategory={category ?? null}
          busy={busy}
          onBack={() => setMode("view")}
          onCreate={onSave}
        />
      )}
      {mode !== "edit" && (
        <div className="piece-details">
          <GarmentSummary item={item} slot={item.slot} />
          {mode === "delete" && (
            <>
              <p className="text-center font-medium">{t("garment.remove")}</p>
              <div className="garment-footer">
                <Button variant="text" disabled={busy} onClick={() => setMode("view")}>
                  {t("profileEdit.cancel")}
                </Button>
                <Button
                  fullWidth
                  className="bg-error text-on-error"
                  disabled={busy}
                  onClick={onDelete}
                >
                  {t("challenge.confirm")}
                </Button>
              </div>
            </>
          )}
          {mode !== "delete" && (
            <>
              <div className="garment-tags">
                {[...new Set(more)].map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
              <div className="garment-actions">
                <button
                  className="garment-delete"
                  type="button"
                  aria-label={t("closet.delete")}
                  disabled={busy}
                  onClick={() => setMode("delete")}
                >
                  <svg
                    width="21"
                    height="21"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7" />
                  </svg>
                </button>
                <Button fullWidth size="lg" disabled={busy} onClick={() => setMode("edit")}>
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
                  {t("garment.edit")}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
