import type { ClosetManualWizardProps } from "@/pages/closet-page/ui/closet-manual-wizard.types.js";
import { GarmentBasics } from "@/pages/closet-page/ui/garment-basics.js";
import { GarmentOptions } from "@/pages/closet-page/ui/garment-options.js";
import { GarmentSwatches } from "@/pages/closet-page/ui/garment-swatches.js";
import { GarmentTypeStep } from "@/pages/closet-page/ui/garment-type-step.js";
import { useClosetManualWizard } from "@/pages/closet-page/ui/use-closet-manual-wizard.js";
import { Button } from "@/shared/ui";

export function ClosetManualWizard(props: ClosetManualWizardProps) {
  const state = useClosetManualWizard(props);
  const {
    t,
    i18n,
    editing,
    review,
    setReview,
    choosing,
    setChoosing,
    category,
    color,
    step,
    heading,
    name,
    save,
    busy,
    item,
    detection,
    onBack,
  } = state;
  let saveLabel = item ? "closet.save" : "closet.confirm";
  if (busy) {
    saveLabel = "experience.saving";
  } else if (detection) {
    saveLabel = "garment.apply";
  }
  const progress = !editing && (
    <div className="step-count">
      <span>{t("studio.step", { n: step.toLocaleString(i18n.language) })}</span>
      <progress max="3" value={step} />
    </div>
  );

  if (choosing || !category) {
    return <GarmentTypeStep state={state}>{progress}</GarmentTypeStep>;
  }

  return (
    <div className="garment-editor" data-step={editing ? 0 : step}>
      {progress}
      {!editing && (
        <div className="studio-intro">
          <h3 ref={heading} tabIndex={-1}>
            {t(review ? "studio.review" : "closet.colorQuestion")}
          </h3>
          <p>{t(review ? "studio.reviewHint" : "studio.colourHint")}</p>
        </div>
      )}
      <fieldset disabled={busy}>
        <GarmentBasics state={state} />
        <GarmentSwatches state={state} />
        <GarmentOptions state={state} />
      </fieldset>
      <div className="garment-footer">
        <Button
          variant="text"
          disabled={busy}
          onClick={() => {
            if (editing) {
              onBack();
            } else if (review) {
              setReview(false);
            } else {
              setChoosing(true);
            }
          }}
        >
          {t(editing ? "profileEdit.cancel" : "closet.back")}
        </Button>
        {!editing && !review && (
          <Button fullWidth size="lg" disabled={busy || !color} onClick={() => setReview(true)}>
            {t("studio.next")}
          </Button>
        )}
        {(editing || review) && (
          <Button fullWidth size="lg" disabled={busy || !color || !name.trim()} onClick={save}>
            {t(saveLabel)}
          </Button>
        )}
      </div>
    </div>
  );
}
