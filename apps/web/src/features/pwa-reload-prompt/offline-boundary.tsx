import { Navigate, useLocation } from "react-router";

import type { OfflineBoundaryProps } from "@/features/pwa-reload-prompt/offline-boundary.types.js";
import { useOfflineOnly } from "@/shared/lib/offline/offline-context.js";

export function OfflineBoundary({ children }: OfflineBoundaryProps) {
  const offlineOnly = useOfflineOnly();
  const { pathname } = useLocation();
  if (
    offlineOnly &&
    (pathname === "/" || pathname.startsWith("/sign-") || pathname.startsWith("/sso"))
  ) {
    return <Navigate to="/today" replace />;
  }
  return children;
}
