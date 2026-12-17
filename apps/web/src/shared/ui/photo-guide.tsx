import { useTranslation } from "react-i18next";

import { BottomSheet, Button } from "@/shared/ui";
import type { PhotoGuideProps } from "@/shared/ui/photo-guide.types.js";
import { usePhotoGuide } from "@/shared/ui/use-photo-guide.js";

export function PhotoGuide({ onPick, onClose }: PhotoGuideProps) {
  const { t } = useTranslation();
  const { camera, gallery, invalid, choose } = usePhotoGuide({ onPick, onClose });
  return (
    <BottomSheet title={t("photoGuide.title")} open onClose={onClose}>
      <div className="photo-guide">
        <div className="guide-frame">
          <img src="/catalog/piece-5.webp" alt="" />
          <svg
            viewBox="0 0 160 160"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 30V5h25m100 0h25v25m0 100v25h-25m-100 0H5v-25" />
          </svg>
        </div>
        <ol>
          {["light", "frame", "check"].map((tip, index) => (
            <li key={tip}>
              <span aria-hidden="true">{index + 1}</span>
              {t("photoGuide." + tip)}
            </li>
          ))}
        </ol>
        {invalid && (
          <p role="alert" className="text-error">
            {t("studio.invalid")}
          </p>
        )}
        <input
          ref={gallery}
          hidden
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={t("photoGuide.gallery")}
          onChange={(event) => {
            choose(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={camera}
          hidden
          type="file"
          capture="environment"
          accept="image/jpeg,image/png,image/webp"
          aria-label={t("photoGuide.camera")}
          onChange={(event) => {
            choose(event.target.files);
            event.target.value = "";
          }}
        />
        <Button fullWidth size="lg" onClick={() => camera.current?.click()}>
          <svg
            aria-hidden="true"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M3 7h4l2-3h6l2 3h4v13H3Z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
          {t("photoGuide.camera")}
        </Button>
        <Button fullWidth variant="tonal" onClick={() => gallery.current?.click()}>
          {t("photoGuide.gallery")}
        </Button>
      </div>
    </BottomSheet>
  );
}
