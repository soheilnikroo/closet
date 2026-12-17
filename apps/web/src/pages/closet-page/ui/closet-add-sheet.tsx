import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ClosetAddSheetProps } from "@/pages/closet-page/ui/closet-add-sheet.types.js";
import { ClosetManualWizard } from "@/pages/closet-page/ui/closet-manual-wizard.js";
import { BottomSheet, Button } from "@/shared/ui";
import { PhotoGuide } from "@/shared/ui/photo-guide.js";

export function ClosetAddSheet({
  open,
  busy,
  error,
  categories,
  presetCategory,
  openManual,
  onClose,
  onUpload,
  onSample,
  onCreate,
}: ClosetAddSheetProps) {
  const { t } = useTranslation();
  const [guide, setGuide] = useState(false);
  const [manual, setManual] = useState(openManual);
  return (
    <BottomSheet
      fullScreen
      open={open}
      title={t("closet.add")}
      onClose={() => {
        if (!busy) {
          onClose();
        }
      }}
    >
      {error ? (
        <p role="alert" className="mb-3 text-sm text-error">
          {error}
        </p>
      ) : null}
      {manual ? (
        <ClosetManualWizard
          categories={categories}
          busy={busy}
          initialCategory={presetCategory}
          onBack={() => setManual(false)}
          onCreate={onCreate}
        />
      ) : (
        <div className="add-choices">
          <div className="studio-intro">
            <div className="studio-still" aria-hidden="true">
              {[5, 0, 10].map((id) => (
                <img key={id} src={"/catalog/piece-" + id + ".webp"} alt="" />
              ))}
            </div>
            <h3>{t("studio.start")}</h3>
            <p>{t("studio.startHint")}</p>
          </div>
          <button
            className="add-method"
            type="button"
            disabled={busy}
            onClick={() => setGuide(true)}
          >
            <span className="method-art">
              <img alt="" src="/catalog/piece-5.webp" />
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 7h4l2-3h6l2 3h4v13H3Z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
            <span>
              <strong>{t("closet.photo")}</strong>
              <small>{t("closet.photoHint")}</small>
            </span>
            <span className="profile-row-arrow" aria-hidden="true">
              ›
            </span>
          </button>
          <button
            className="add-method"
            type="button"
            disabled={busy}
            onClick={() => setManual(true)}
          >
            <span className="method-art">
              <img alt="" src="/catalog/piece-4.webp" />
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m4 16 13-13 4 4L8 20l-5 1 1-5Zm10-10 4 4" />
              </svg>
            </span>
            <span>
              <strong>{t("closet.manual")}</strong>
              <small>{t("closet.manualHint")}</small>
            </span>
            <span className="profile-row-arrow" aria-hidden="true">
              ›
            </span>
          </button>
          <Button fullWidth variant="text" disabled={busy} onClick={onSample}>
            {t("closet.useSample")}
          </Button>
          {busy ? <p role="status">{t("experience.loading")}</p> : null}
        </div>
      )}
      {guide ? <PhotoGuide onPick={onUpload} onClose={() => setGuide(false)} /> : null}
    </BottomSheet>
  );
}
