import { useTranslation } from "react-i18next";

import { useOffline } from "@/shared/lib/offline/offline-context.js";

export function OfflineStatus() {
  const offline = useOffline();
  const { t } = useTranslation();
  if (!offline) {
    return null;
  }
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-md rounded-2xl bg-inverse-surface px-4 py-3 text-sm text-inverse-on-surface shadow-elevation-2"
    >
      {t("pwa.offlineBrowsing")}
    </div>
  );
}

export { OfflineBoundary } from "@/features/pwa-reload-prompt/offline-boundary.js";
