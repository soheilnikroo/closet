import { Navigate, useLocation } from "react-router";

import { useOfflineOnly } from "@/shared/lib/offline/offline-context.js";

import type { OfflineBoundaryProps } from "./offline-boundary.types.js";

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
