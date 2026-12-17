import { resources } from "@closet/shared/copy";
import { Outlet } from "react-router";

import { AppProviders } from "@/app/providers";
import { PerformanceDiagnostics } from "@/features/performance-diagnostics/performance-diagnostics.js";
import { PwaReloadPrompt } from "@/features/pwa-reload-prompt";
import { OfflineBoundary, OfflineStatus } from "@/features/pwa-reload-prompt/offline-status.js";

import appStyles from "@/app/styles/app.css?url";

const { app } = resources["en-GB"].translation;
export const meta = () => [
  { title: app.title },
  {
    name: "description",
    content: app.description,
  },
];

export const links = () => [
  { rel: "stylesheet", href: appStyles },
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon-180x180.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

export default function App() {
  return (
    <AppProviders>
      <OfflineBoundary>
        <Outlet />
      </OfflineBoundary>
      <OfflineStatus />
      <PwaReloadPrompt />
      <PerformanceDiagnostics />
    </AppProviders>
  );
}

export { Layout } from "~/app/layout.js";
export { HydrateFallback } from "~/app/hydrate-fallback.js";
