import type { OutfitBuilderProps } from "@/pages/collections-page/outfit-builder.types.js";
import { Piece } from "@/pages/collections-page/piece.js";
import { useOutfitBuilder } from "@/pages/collections-page/use-outfit-builder.js";
import { garmentName } from "@/shared/lib/garment-name.js";
import { BottomSheet, Button, TextField } from "@/shared/ui";

export function OutfitBuilder(props: OutfitBuilderProps) {
  const { collections, target, onClose } = props;
  const {
    t,
    i18n,
    navigate,
    items,
    picked,
    slot,
    setSlot,
    review,
    setReview,
    destination,
    setDestination,
    collectionName,
    setCollectionName,
    name,
    setName,
    busy,
    error,
    slots,
    toggle,
    save,
  } = useOutfitBuilder(props);

  const actionLabel = review ? "studio.save" : "studio.next";
  return (
    <BottomSheet
      fullScreen
      open
      title={t("studio.build")}
      onClose={() => {
        if (!busy) {
          onClose();
        }
      }}
    >
      <div className="look-builder">
        {!items && !error && <p role="status">{t("experience.loading")}</p>}
        {items && slots.length < 2 && (
          <div className="studio-intro">
            <p>{t("studio.pickHint")}</p>
            <Button
              className="mt-4"
              onClick={() => {
                void navigate("/closet?add=new");
              }}
            >
              {t("closet.add")}
            </Button>
          </div>
        )}
        {items && slots.length >= 2 && (
          <>
            {!review && (
              <div className="studio-intro">
                <h3>{t("studio.pick")}</h3>
                <p>{t("studio.pickHint")}</p>
              </div>
            )}
            {picked.length > 0 && (
              <div className="picked" data-review={review}>
                {picked.map((item) => (
                  <button
                    type="button"
                    disabled={busy}
                    key={item.id}
                    aria-label={t("studio.remove", { name: garmentName(item, i18n.language) })}
                    onClick={() => {
                      toggle(item);
                      setReview(false);
                    }}
                  >
                    <Piece item={item} />
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}
            {review && (
              <fieldset disabled={busy} className="grid gap-4">
                <TextField
                  label={t("studio.outfit")}
                  value={name}
                  dir="auto"
                  placeholder={t("studio.mine")}
                  maxLength={100}
                  onChange={(event) => setName(event.target.value)}
                />
                {!target && collections.length > 0 && (
                  <label className="grid gap-2 text-sm">
                    {t("studio.destination")}
                    <select
                      value={destination}
                      onChange={(event) => setDestination(event.target.value)}
                    >
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                      <option value="">{t("studio.newCollection")}</option>
                    </select>
                  </label>
                )}
                {!destination && (
                  <TextField
                    label={t("studio.collectionName")}
                    maxLength={80}
                    value={collectionName}
                    onChange={(event) => setCollectionName(event.target.value)}
                  />
                )}
              </fieldset>
            )}
            {!review && (
              <>
                <div className="option-chips">
                  <button type="button" aria-pressed={!slot} onClick={() => setSlot("")}>
                    {t("closet.all")}
                  </button>
                  {slots.map((key) => (
                    <button
                      type="button"
                      key={key}
                      aria-pressed={slot === key}
                      onClick={() => setSlot(key)}
                    >
                      {t("closet.slots." + key)}
                    </button>
                  ))}
                </div>
                <div className="builder-grid">
                  {items
                    .filter((item) => !slot || slot === item.slot)
                    .map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        aria-pressed={picked.some((p) => p.id === item.id)}
                        onClick={() => toggle(item)}
                      >
                        <Piece item={item} />
                        <span>{garmentName(item, i18n.language)}</span>
                      </button>
                    ))}
                </div>
              </>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
        {slots.length >= 2 && (
          <div className="garment-footer">
            {review && (
              <Button variant="text" disabled={busy} onClick={() => setReview(false)}>
                {t("closet.back")}
              </Button>
            )}
            <Button
              fullWidth
              disabled={
                busy || picked.length < 2 || (review && !destination && !collectionName.trim())
              }
              onClick={(event) => {
                if (review) {
                  void save();
                } else {
                  setReview(true);
                  const scroller = event.currentTarget.closest(".sheet-scroll");
                  if (scroller) {
                    scroller.scrollTop = 0;
                  }
                }
              }}
            >
              {t(busy ? "experience.saving" : actionLabel)}
            </Button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
